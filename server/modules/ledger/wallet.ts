import "server-only";
import { and, desc, eq, gte, lt, or, sql } from "drizzle-orm";
import type { Db } from "@/server/db";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { users } from "@/server/db/schema/users";
import { config } from "@/server/config";
import { AppError } from "@/server/lib/AppError";
import { getDailyEarnWindow } from "./mutations";

const LEDGER_PAGE_SIZE = 20;

type WalletCursor = Readonly<{ id: string }>;
type WalletEntry = Readonly<{
  id: string;
  type: typeof ledgerEntries.$inferSelect.type;
  deltaBalance: number;
  deltaHeld: number;
  createdAt: string;
}>;

function encodeCursor(entry: Pick<typeof ledgerEntries.$inferSelect, "id">): string {
  return Buffer.from(entry.id).toString("base64url");
}

function decodeCursor(cursor: string): WalletCursor {
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(cursor) || cursor.length > 512) {
      throw new Error("Invalid cursor encoding.");
    }

    const id = Buffer.from(cursor, "base64url").toString("utf8");

    if (
      Buffer.from(id).toString("base64url") !== cursor ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
    ) {
      throw new Error("Invalid cursor contents.");
    }

    return { id };
  } catch {
    throw new AppError("VALIDATION_ERROR");
  }
}

export async function getWallet(db: Db, userId: string, cursor?: string | null): Promise<Readonly<{
  balance: number;
  held: number;
  spendable: number;
  capRemaining: number;
  entries: readonly WalletEntry[];
  nextCursor: string | null;
}>> {
  const [user] = await db
    .select({ balance: users.balance, held: users.held })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new AppError("NOT_FOUND");
  }

  const { start, end } = getDailyEarnWindow();
  const [totals] = await db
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

  const conditions = [eq(ledgerEntries.userId, userId)];

  if (cursor) {
    const decodedCursor = decodeCursor(cursor);
    const [cursorEntry] = await db
      .select({ id: ledgerEntries.id, createdAt: ledgerEntries.createdAt })
      .from(ledgerEntries)
      .where(and(eq(ledgerEntries.id, decodedCursor.id), eq(ledgerEntries.userId, userId)))
      .limit(1);

    if (!cursorEntry) {
      throw new AppError("VALIDATION_ERROR");
    }

    conditions.push(
      or(
        lt(ledgerEntries.createdAt, cursorEntry.createdAt),
        and(eq(ledgerEntries.createdAt, cursorEntry.createdAt), lt(ledgerEntries.id, decodedCursor.id)),
      )!,
    );
  }

  const rows = await db
    .select({
      id: ledgerEntries.id,
      type: ledgerEntries.type,
      deltaBalance: ledgerEntries.deltaBalance,
      deltaHeld: ledgerEntries.deltaHeld,
      createdAt: ledgerEntries.createdAt,
    })
    .from(ledgerEntries)
    .where(and(...conditions))
    .orderBy(desc(ledgerEntries.createdAt), desc(ledgerEntries.id))
    .limit(LEDGER_PAGE_SIZE + 1);
  const hasMore = rows.length > LEDGER_PAGE_SIZE;
  const page = rows.slice(0, LEDGER_PAGE_SIZE);
  const entries = page.map(({ createdAt, ...entry }) => ({
    ...entry,
    createdAt: createdAt.toISOString(),
  }));
  const nextCursor = hasMore ? encodeCursor(page[page.length - 1]) : null;

  return {
    balance: user.balance,
    held: user.held,
    spendable: user.balance - user.held,
    capRemaining: Math.max(0, config.DAILY_EARN_CAP - (totals?.earned ?? 0)),
    entries,
    nextCursor,
  };
}