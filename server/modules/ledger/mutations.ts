import "server-only";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import type { Db } from "@/server/db";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { studySettings } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { config } from "@/server/config";
import { AppError } from "@/server/lib/AppError";
import { recordEvent } from "@/server/modules/study/events";

export type LedgerTransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type LedgerReference = Readonly<{
  refType: "submission" | "redemption" | "listing" | "bid";
  refId: string;
}>;
export type LedgerEntry = typeof ledgerEntries.$inferSelect;
type LockedUser = Pick<typeof users.$inferSelect, "id" | "role" | "arm" | "balance" | "held">;

type LedgerMetadata = Record<string, unknown>;

function validateKeyAndReference(idempotencyKey: string, ref: LedgerReference): void {
  if (
    idempotencyKey.trim().length === 0 ||
    !["submission", "redemption", "listing", "bid"].includes(ref.refType) ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ref.refId)
  ) {
    throw new AppError("VALIDATION_ERROR");
  }
}

function validateAmount(amount: number, allowZero = false): void {
  if (!Number.isSafeInteger(amount) || (allowZero ? amount < 0 : amount <= 0)) {
    throw new AppError("VALIDATION_ERROR");
  }
}

function localDateParts(date: Date, timeZone: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find(({ type }) => type === "year")?.value),
    month: Number(parts.find(({ type }) => type === "month")?.value),
    day: Number(parts.find(({ type }) => type === "day")?.value),
  };
}

function zonedMidnight(parts: { year: number; month: number; day: number }, timeZone: string): Date {
  const targetWallTime = Date.UTC(parts.year, parts.month - 1, parts.day);
  let timestamp = targetWallTime;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const localParts = formatter.formatToParts(new Date(timestamp));
    const wallTime = Date.UTC(
      Number(localParts.find(({ type }) => type === "year")?.value),
      Number(localParts.find(({ type }) => type === "month")?.value) - 1,
      Number(localParts.find(({ type }) => type === "day")?.value),
      Number(localParts.find(({ type }) => type === "hour")?.value),
      Number(localParts.find(({ type }) => type === "minute")?.value),
      Number(localParts.find(({ type }) => type === "second")?.value),
    );
    const difference = targetWallTime - wallTime;

    if (difference === 0) {
      break;
    }

    timestamp += difference;
  }

  return new Date(timestamp);
}

export function getDailyEarnWindow(now = new Date()): Readonly<{ start: Date; end: Date }> {
  const today = localDateParts(now, config.TIMEZONE);
  const nextDayDate = new Date(Date.UTC(today.year, today.month - 1, today.day + 1));
  const nextDay = {
    year: nextDayDate.getUTCFullYear(),
    month: nextDayDate.getUTCMonth() + 1,
    day: nextDayDate.getUTCDate(),
  };

  return {
    start: zonedMidnight(today, config.TIMEZONE),
    end: zonedMidnight(nextDay, config.TIMEZONE),
  };
}

async function lockUser(tx: LedgerTransaction, userId: string): Promise<LockedUser> {
  const [user] = await tx
    .select({
      id: users.id,
      role: users.role,
      arm: users.arm,
      balance: users.balance,
      held: users.held,
    })
    .from(users)
    .where(eq(users.id, userId))
    .for("update")
    .limit(1);

  if (!user) {
    throw new AppError("NOT_FOUND");
  }

  return user;
}

async function lockUsersInOrder(
  tx: LedgerTransaction,
  userIds: readonly string[],
): Promise<Map<string, LockedUser>> {
  const lockedUsers = new Map<string, LockedUser>();

  for (const userId of [...userIds].sort()) {
    lockedUsers.set(userId, await lockUser(tx, userId));
  }

  return lockedUsers;
}

async function existingEntry(
  tx: LedgerTransaction,
  idempotencyKey: string,
  userId: string,
  type: LedgerEntry["type"],
): Promise<LedgerEntry | null> {
  const [entry] = await tx
    .select()
    .from(ledgerEntries)
    .where(eq(ledgerEntries.idempotencyKey, idempotencyKey))
    .limit(1);

  if (!entry) {
    return null;
  }

  if (entry.userId !== userId || entry.type !== type) {
    throw new AppError("CONFLICT");
  }

  return entry;
}

async function insertEntry(
  tx: LedgerTransaction,
  values: typeof ledgerEntries.$inferInsert,
): Promise<LedgerEntry> {
  const [entry] = await tx.insert(ledgerEntries).values(values).returning();

  if (!entry) {
    throw new AppError("INTERNAL_ERROR");
  }

  return entry;
}

export async function remainingDailyCap(
  tx: LedgerTransaction,
  userId: string,
  now = new Date(),
): Promise<number> {
  const { start, end } = getDailyEarnWindow(now);
  const [totals] = await tx
    .select({ earned: sql<number>`COALESCE(SUM(${ledgerEntries.deltaBalance}), 0)::int` })
    .from(ledgerEntries)
    .where(
      and(
        eq(ledgerEntries.userId, userId),
        eq(ledgerEntries.type, "EARN"),
        gte(ledgerEntries.createdAt, start),
        lt(ledgerEntries.createdAt, end),
      ),
    );

  return Math.max(0, config.DAILY_EARN_CAP - (totals?.earned ?? 0));
}

export async function earn(
  tx: LedgerTransaction,
  userId: string,
  requested: number,
  idempotencyKey: string,
  ref: LedgerReference,
  meta: LedgerMetadata = {},
): Promise<LedgerEntry> {
  validateAmount(requested, true);
  validateKeyAndReference(idempotencyKey, ref);
  const user = await lockUser(tx, userId);
  const previous = await existingEntry(tx, idempotencyKey, userId, "EARN");

  if (previous) {
    return previous;
  }

  const [study] = await tx
    .select({ phase: studySettings.phase })
    .from(studySettings)
    .where(eq(studySettings.id, 1))
    .limit(1);

  if (!study) {
    throw new AppError("INTERNAL_ERROR");
  }

  const capRemaining = await remainingDailyCap(tx, userId);
  const credited = study.phase === "FOLLOW_UP" ? 0 : Math.min(requested, capRemaining);
  const entry = await insertEntry(tx, {
    userId,
    type: "EARN",
    deltaBalance: credited,
    deltaHeld: 0,
    idempotencyKey,
    refType: ref.refType,
    refId: ref.refId,
    meta,
  });

  await tx
    .update(users)
    .set({ balance: sql`${users.balance} + ${credited}` })
    .where(eq(users.id, userId));

  await recordEvent(tx, user, study.phase, {
    name: "ecopoints_credited",
    payload: { requested, credited, clamped: credited < requested },
  });

  return entry;
}

export async function spend(
  tx: LedgerTransaction,
  userId: string,
  amount: number,
  idempotencyKey: string,
  ref: LedgerReference,
): Promise<LedgerEntry> {
  validateAmount(amount);
  validateKeyAndReference(idempotencyKey, ref);
  const user = await lockUser(tx, userId);
  const previous = await existingEntry(tx, idempotencyKey, userId, "SPEND");

  if (previous) {
    return previous;
  }

  if (user.balance - user.held < amount) {
    throw new AppError("INSUFFICIENT_POINTS");
  }

  const entry = await insertEntry(tx, {
    userId,
    type: "SPEND",
    deltaBalance: -amount,
    deltaHeld: 0,
    idempotencyKey,
    refType: ref.refType,
    refId: ref.refId,
  });

  await tx
    .update(users)
    .set({ balance: sql`${users.balance} - ${amount}` })
    .where(eq(users.id, userId));

  return entry;
}

export async function hold(
  tx: LedgerTransaction,
  userId: string,
  amount: number,
  idempotencyKey: string,
  ref: LedgerReference,
): Promise<LedgerEntry> {
  validateAmount(amount);
  validateKeyAndReference(idempotencyKey, ref);
  const user = await lockUser(tx, userId);
  const previous = await existingEntry(tx, idempotencyKey, userId, "HOLD");

  if (previous) {
    return previous;
  }

  if (user.balance - user.held < amount) {
    throw new AppError("INSUFFICIENT_POINTS");
  }

  const entry = await insertEntry(tx, {
    userId,
    type: "HOLD",
    deltaBalance: 0,
    deltaHeld: amount,
    idempotencyKey,
    refType: ref.refType,
    refId: ref.refId,
  });

  await tx
    .update(users)
    .set({ held: sql`${users.held} + ${amount}` })
    .where(eq(users.id, userId));

  return entry;
}

export async function release(
  tx: LedgerTransaction,
  userId: string,
  amount: number,
  idempotencyKey: string,
  ref: LedgerReference,
): Promise<LedgerEntry> {
  validateAmount(amount);
  validateKeyAndReference(idempotencyKey, ref);
  const user = await lockUser(tx, userId);
  const previous = await existingEntry(tx, idempotencyKey, userId, "RELEASE");

  if (previous) {
    return previous;
  }

  if (user.held < amount) {
    throw new AppError("INSUFFICIENT_POINTS");
  }

  const entry = await insertEntry(tx, {
    userId,
    type: "RELEASE",
    deltaBalance: 0,
    deltaHeld: -amount,
    idempotencyKey,
    refType: ref.refType,
    refId: ref.refId,
  });

  await tx
    .update(users)
    .set({ held: sql`${users.held} - ${amount}` })
    .where(eq(users.id, userId));

  return entry;
}

export async function transfer(
  tx: LedgerTransaction,
  fromId: string,
  toId: string,
  amount: number,
  idempotencyKey: string,
  ref: LedgerReference,
  meta: LedgerMetadata = {},
): Promise<readonly [LedgerEntry, LedgerEntry]> {
  validateAmount(amount);
  validateKeyAndReference(idempotencyKey, ref);

  if (fromId === toId) {
    throw new AppError("VALIDATION_ERROR");
  }

  const lockedUsers = await lockUsersInOrder(tx, [fromId, toId]);
  const from = lockedUsers.get(fromId);
  const to = lockedUsers.get(toId);

  if (!from || !to) {
    throw new AppError("NOT_FOUND");
  }

  const outKey = `${idempotencyKey}:out`;
  const inKey = `${idempotencyKey}:in`;
  const existingOut = await tx
    .select()
    .from(ledgerEntries)
    .where(eq(ledgerEntries.idempotencyKey, outKey))
    .limit(1);
  const existingIn = await tx
    .select()
    .from(ledgerEntries)
    .where(eq(ledgerEntries.idempotencyKey, inKey))
    .limit(1);

  if (existingOut[0] || existingIn[0]) {
    const out = existingOut[0];
    const incoming = existingIn[0];

    if (
      !out ||
      !incoming ||
      out.userId !== fromId ||
      incoming.userId !== toId ||
      out.type !== "TRANSFER" ||
      incoming.type !== "TRANSFER"
    ) {
      throw new AppError("CONFLICT");
    }

    return [out, incoming];
  }

  if (from.balance - from.held < amount) {
    throw new AppError("INSUFFICIENT_POINTS");
  }

  const out = await insertEntry(tx, {
    userId: fromId,
    type: "TRANSFER",
    deltaBalance: -amount,
    deltaHeld: 0,
    idempotencyKey: outKey,
    refType: ref.refType,
    refId: ref.refId,
    meta,
  });
  const incoming = await insertEntry(tx, {
    userId: toId,
    type: "TRANSFER",
    deltaBalance: amount,
    deltaHeld: 0,
    idempotencyKey: inKey,
    refType: ref.refType,
    refId: ref.refId,
    meta,
  });

  await tx
    .update(users)
    .set({ balance: sql`${users.balance} - ${amount}` })
    .where(eq(users.id, fromId));
  await tx
    .update(users)
    .set({ balance: sql`${users.balance} + ${amount}` })
    .where(eq(users.id, toId));

  return [out, incoming];
}