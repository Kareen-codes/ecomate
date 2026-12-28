import { randomUUID } from "node:crypto";
import { asc, eq, sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/server/config";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { researchEvents, studySettings } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { earn, getDailyEarnWindow, getWallet, hold, release, remainingDailyCap, spend, transfer } from "@/server/modules/ledger";

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());
const reference = () => ({ refType: "submission" as const, refId: randomUUID() });

describe("Lagos daily earn window", () => {
  it("uses configured timezone boundaries for Lagos-local days", () => {
    const beforeMidnight = getDailyEarnWindow(new Date("2026-12-23T22:59:59.000Z"));
    const afterMidnight = getDailyEarnWindow(new Date("2026-12-23T23:00:00.000Z"));

    expect(beforeMidnight.start.toISOString()).toBe("2026-12-22T23:00:00.000Z");
    expect(beforeMidnight.end.toISOString()).toBe("2026-12-23T23:00:00.000Z");
    expect(afterMidnight.start.toISOString()).toBe(beforeMidnight.end.toISOString());
  });
});

describe.skipIf(!testDatabaseConfigured)("ledger database invariants", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  async function createUser(clerkId = `ledger-${randomUUID()}`) {
    const [user] = await getDb()
      .insert(users)
      .values({ clerkId, email: `${clerkId}@example.test`, arm: "B" })
      .returning();

    return user;
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
    vi.stubEnv("PSEUDONYM_SECRET", "ledger-integration-test-secret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("clamps earnings, preserves idempotency, and records the credit event", async () => {
    const db = getDb();
    const user = await createUser();
    const key = `earn:${randomUUID()}`;

    const first = await db.transaction((tx) => earn(tx, user.id, 80, key, reference()));
    const retry = await db.transaction((tx) => earn(tx, user.id, 95, key, reference()));
    const clamped = await db.transaction((tx) => earn(tx, user.id, 50, `earn:${randomUUID()}`, reference()));
    const atCap = await db.transaction((tx) => earn(tx, user.id, 5, `earn:${randomUUID()}`, reference()));
    const [snapshot] = await db.select({ balance: users.balance }).from(users).where(eq(users.id, user.id));
    const events = await db
      .select()
      .from(researchEvents)
      .where(eq(researchEvents.userId, user.id))
      .orderBy(asc(researchEvents.createdAt), asc(researchEvents.id));

    expect(first.deltaBalance).toBe(80);
    expect(retry.id).toBe(first.id);
    expect(clamped.deltaBalance).toBe(20);
    expect(atCap.deltaBalance).toBe(0);
    expect(snapshot.balance).toBe(100);
    expect(events).toHaveLength(3);
    expect(events.map(({ payload }) => payload)).toEqual(expect.arrayContaining([
      { requested: 80, credited: 80, clamped: false },
      { requested: 50, credited: 20, clamped: true },
      { requested: 5, credited: 0, clamped: true },
    ]));
  }, 30_000);

  it("serializes concurrent earnings so the daily cap cannot be exceeded", async () => {
    const db = getDb();
    const user = await createUser();

    const entries = await Promise.all(
      Array.from({ length: 4 }, (_, index) =>
        db.transaction((tx) => earn(tx, user.id, 40, `parallel:${index}:${randomUUID()}`, reference())),
      ),
    );
    const [snapshot] = await db.select({ balance: users.balance }).from(users).where(eq(users.id, user.id));

    expect(entries.reduce((total, entry) => total + entry.deltaBalance, 0)).toBe(config.DAILY_EARN_CAP);
    expect(snapshot.balance).toBe(config.DAILY_EARN_CAP);
  }, 30_000);

  it("writes a zero-credit entry and event during FOLLOW_UP", async () => {
    const db = getDb();
    const user = await createUser();
    await db.update(studySettings).set({ phase: "FOLLOW_UP" }).where(eq(studySettings.id, 1));

    const entry = await db.transaction((tx) => earn(tx, user.id, 25, `follow-up:${randomUUID()}`, reference()));
    const [event] = await db.select().from(researchEvents).where(eq(researchEvents.userId, user.id));
    const [snapshot] = await db.select({ balance: users.balance }).from(users).where(eq(users.id, user.id));

    expect(entry).toMatchObject({ type: "EARN", deltaBalance: 0 });
    expect(event).toMatchObject({ phase: "FOLLOW_UP", payload: { requested: 25, credited: 0, clamped: true } });
    expect(snapshot.balance).toBe(0);
  }, 30_000);

  it("rejects overspending and overholding, then releases held auction points", async () => {
    const db = getDb();
    const user = await createUser();
    await db.transaction((tx) => earn(tx, user.id, 40, `seed:${randomUUID()}`, reference()));
    const bidRef = { refType: "bid" as const, refId: randomUUID() };

    await db.transaction((tx) => hold(tx, user.id, 30, `hold:${randomUUID()}`, bidRef));
    await expect(
      db.transaction((tx) => spend(tx, user.id, 11, `spend:${randomUUID()}`, reference())),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_POINTS" });
    await expect(
      db.transaction((tx) => hold(tx, user.id, 11, `hold:${randomUUID()}`, bidRef)),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_POINTS" });

    await db.transaction((tx) => release(tx, user.id, 10, `release:${randomUUID()}`, bidRef));
    await db.transaction((tx) => spend(tx, user.id, 20, `spend:${randomUUID()}`, reference()));
    const [snapshot] = await db
      .select({ balance: users.balance, held: users.held })
      .from(users)
      .where(eq(users.id, user.id));

    expect(snapshot).toEqual({ balance: 20, held: 20 });
  }, 30_000);

  it("locks transfer participants in stable order for opposite-direction transfers", async () => {
    const db = getDb();
    const first = await createUser();
    const second = await createUser();
    await db.transaction((tx) => earn(tx, first.id, 40, `seed:${randomUUID()}`, reference()));
    await db.transaction((tx) => earn(tx, second.id, 40, `seed:${randomUUID()}`, reference()));

    await Promise.all([
      db.transaction((tx) => transfer(tx, first.id, second.id, 15, `transfer:${randomUUID()}`, reference())),
      db.transaction((tx) => transfer(tx, second.id, first.id, 15, `transfer:${randomUUID()}`, reference())),
    ]);

    const snapshots = await db
      .select({ id: users.id, balance: users.balance, held: users.held })
      .from(users)
      .where(sql`${users.id} IN (${first.id}::uuid, ${second.id}::uuid)`);
    const transferRows = await db
      .select({ deltaBalance: ledgerEntries.deltaBalance })
      .from(ledgerEntries)
      .where(eq(ledgerEntries.type, "TRANSFER"));

    expect(snapshots).toHaveLength(2);
    expect(snapshots.every(({ balance, held }) => balance === 40 && held === 0)).toBe(true);
    expect(transferRows).toHaveLength(4);
    expect(transferRows.reduce((total, entry) => total + entry.deltaBalance, 0)).toBe(0);
  }, 30_000);

  it("keeps cached snapshots equal to the sum of ledger deltas", async () => {
    const db = getDb();
    const user = await createUser();
    const recipient = await createUser();
    const bidRef = { refType: "bid" as const, refId: randomUUID() };
    await db.transaction((tx) => earn(tx, user.id, 60, `earn:${randomUUID()}`, reference()));
    await db.transaction((tx) => hold(tx, user.id, 25, `hold:${randomUUID()}`, bidRef));
    await db.transaction((tx) => release(tx, user.id, 5, `release:${randomUUID()}`, bidRef));
    await db.transaction((tx) => spend(tx, user.id, 10, `spend:${randomUUID()}`, reference()));
    await db.transaction((tx) => transfer(tx, user.id, recipient.id, 15, `transfer:${randomUUID()}`, reference()));

    const wallet = await getWallet(db, user.id);
    const [totals] = await db
      .select({
        balance: sql<number>`COALESCE(SUM(${ledgerEntries.deltaBalance}), 0)::int`,
        held: sql<number>`COALESCE(SUM(${ledgerEntries.deltaHeld}), 0)::int`,
      })
      .from(ledgerEntries)
      .where(eq(ledgerEntries.userId, user.id));

    expect({ balance: wallet.balance, held: wallet.held }).toEqual(totals);
    expect(wallet.spendable).toBe(wallet.balance - wallet.held);
  }, 30_000);

  it("pages equal-timestamp entries without repetition and confines cursor ownership", async () => {
    const db = getDb();
    const user = await createUser();
    const other = await createUser();
    const sameTimestamp = new Date();
    const values = Array.from({ length: 23 }, (_, index) => ({
      userId: user.id,
      type: "EARN" as const,
      deltaBalance: 0,
      deltaHeld: 0,
      idempotencyKey: `page:${user.id}:${index}`,
      refType: "submission",
      refId: randomUUID(),
      createdAt: sameTimestamp,
    }));
    const [foreignCursorEntry] = await db
      .insert(ledgerEntries)
      .values({
        userId: other.id,
        type: "EARN",
        deltaBalance: 0,
        deltaHeld: 0,
        idempotencyKey: `foreign:${randomUUID()}`,
        refType: "submission",
        refId: randomUUID(),
        createdAt: sameTimestamp,
      })
      .returning({ id: ledgerEntries.id, createdAt: ledgerEntries.createdAt });
    await db.insert(ledgerEntries).values(values);

    const firstPage = await getWallet(db, user.id);
    const secondPage = await getWallet(db, user.id, firstPage.nextCursor);
    const allIds = [...firstPage.entries, ...secondPage.entries].map(({ id }) => id);
    const foreignCursor = Buffer.from(foreignCursorEntry.id).toString("base64url");

    expect(firstPage.entries).toHaveLength(20);
    expect(secondPage.entries).toHaveLength(3);
    expect(new Set(allIds).size).toBe(23);
    await expect(getWallet(db, user.id, foreignCursor)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await expect(getWallet(db, user.id, "invalid-cursor")).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  }, 30_000);


  it("counts only earned entries inside the Lagos daily cap window", async () => {
    const db = getDb();
    const user = await createUser();
    const window = getDailyEarnWindow(new Date("2026-12-23T12:00:00.000Z"));
    await db.insert(ledgerEntries).values([
      {
        userId: user.id,
        type: "EARN",
        deltaBalance: 60,
        deltaHeld: 0,
        idempotencyKey: `before:${randomUUID()}`,
        refType: "submission",
        refId: randomUUID(),
        createdAt: new Date(window.start.getTime() - 1),
      },
      {
        userId: user.id,
        type: "EARN",
        deltaBalance: 35,
        deltaHeld: 0,
        idempotencyKey: `today:${randomUUID()}`,
        refType: "submission",
        refId: randomUUID(),
        createdAt: new Date(window.start.getTime() + 1),
      },
      {
        userId: user.id,
        type: "SPEND",
        deltaBalance: -15,
        deltaHeld: 0,
        idempotencyKey: `spend:${randomUUID()}`,
        refType: "redemption",
        refId: randomUUID(),
        createdAt: new Date(window.start.getTime() + 2),
      },
    ]);

    const remaining = await db.transaction((tx) =>
      remainingDailyCap(tx, user.id, new Date("2026-12-23T12:00:00.000Z")),
    );

    expect(remaining).toBe(config.DAILY_EARN_CAP - 35);
  }, 30_000);
});