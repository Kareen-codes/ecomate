import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";
import { config } from "@/server/config";
import { bids, listings, meetupSpots } from "@/server/db/schema/auction";
import { activityCategories, guides, proofCodes } from "@/server/db/schema/education";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { rewards } from "@/server/db/schema/rewards";
import { reviewLog, submissions } from "@/server/db/schema/submissions";
import { researchEvents } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { seedDatabase } from "@/server/db/seed/seedDatabase";
import { sponsors, weeklyTemplates } from "@/server/db/schema/challenges";
import { recordClientEvent, recordEvent } from "@/server/modules/study";

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());

describe.skipIf(!testDatabaseConfigured)("database foundation", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("keeps seed content repeatable", async () => {
    const db = getDb();
    const before = {
      categories: (await db.select({ id: activityCategories.id }).from(activityCategories)).length,
      guides: (await db.select({ id: guides.id }).from(guides)).length,
      templates: (await db.select({ id: weeklyTemplates.id }).from(weeklyTemplates)).length,
      meetupSpots: (await db.select({ id: meetupSpots.id }).from(meetupSpots)).length,
      rewards: (await db.select({ id: rewards.id }).from(rewards)).length,
      sponsors: (await db.select({ id: sponsors.id }).from(sponsors)).length,
    };

    await seedDatabase(db);
    await seedDatabase(db);

    const after = {
      categories: (await db.select({ id: activityCategories.id }).from(activityCategories)).length,
      guides: (await db.select({ id: guides.id }).from(guides)).length,
      templates: (await db.select({ id: weeklyTemplates.id }).from(weeklyTemplates)).length,
      meetupSpots: (await db.select({ id: meetupSpots.id }).from(meetupSpots)).length,
      rewards: (await db.select({ id: rewards.id }).from(rewards)).length,
      sponsors: (await db.select({ id: sponsors.id }).from(sponsors)).length,
    };

    expect(before).toEqual({
      categories: 4,
      guides: 4,
      templates: 3,
      meetupSpots: 3,
      rewards: 4,
      sponsors: 2,
    });
    expect(after).toEqual(before);
  });

  it("rejects negative balances and held amounts above balance", async () => {
    const db = getDb();
    await expect(
      db.insert(users).values({ clerkId: "negative-balance", email: "negative@example.test", balance: -1 }),
    ).rejects.toThrow();

    await expect(
      db.insert(users).values({
        clerkId: "held-over-balance",
        email: "held@example.test",
        balance: 0,
        held: 1,
      }),
    ).rejects.toThrow();
  });

  it("records a transactional event with internal actor linkage and a private payload", async () => {
    const db = getDb();
    const [user] = await db
      .insert(users)
      .values({ clerkId: "event-recording-user", email: "event-recording@example.test", arm: "B" })
      .returning();

    vi.stubEnv("PSEUDONYM_SECRET", "test-database-pseudonym-secret");

    try {
      await db.transaction((tx) =>
        recordEvent(tx, user, "ACTIVE", { name: "session_started", payload: {} }),
      );
    } finally {
      vi.unstubAllEnvs();
    }

    const [event] = await db
      .select()
      .from(researchEvents)
      .where(eq(researchEvents.userId, user.id));

    expect(event).toMatchObject({
      userId: user.id,
      arm: "B",
      phase: "ACTIVE",
      name: "session_started",
      payload: {},
    });
    expect(event.payload).not.toHaveProperty("userId");
  });

  it("rejects client guide events for unknown categories", async () => {
    const db = getDb();
    const [user] = await db
      .insert(users)
      .values({ clerkId: "unknown-guide-category-user", email: "unknown-category@example.test", arm: "A" })
      .returning();

    await expect(
      recordClientEvent(db, user, {
        name: "guide_viewed",
        payload: { category: randomUUID() },
      }),
    ).rejects.toThrow();

    const events = await db
      .select({ id: researchEvents.id })
      .from(researchEvents)
      .where(eq(researchEvents.userId, user.id));

    expect(events).toHaveLength(0);
  });

  it("rejects UPDATE and DELETE on every append-only table", async () => {
    const db = getDb();
    const [user] = await db
      .insert(users)
      .values({ clerkId: "append-only-user", email: "append-only@example.test" })
      .returning({ id: users.id });
    const [category] = await db
      .insert(activityCategories)
      .values({ name: "Append-only test category", basePoints: 1 })
      .returning({ id: activityCategories.id });
    const [proofCode] = await db
      .insert(proofCodes)
      .values({ userId: user.id, code: "ABC234", expiresAt: new Date(Date.now() + 60_000) })
      .returning({ id: proofCodes.id });
    const [submission] = await db
      .insert(submissions)
      .values({
        userId: user.id,
        categoryId: category.id,
        proofCodeId: proofCode.id,
        status: "UNREVIEWED",
      })
      .returning({ id: submissions.id });
    const [ledgerEntry] = await db
      .insert(ledgerEntries)
      .values({
        userId: user.id,
        type: "EARN",
        deltaBalance: 0,
        deltaHeld: 0,
        idempotencyKey: "append-only-test:earn",
        refType: "submission",
        refId: submission.id,
      })
      .returning({ id: ledgerEntries.id });
    const [review] = await db
      .insert(reviewLog)
      .values({
        submissionId: submission.id,
        kind: "REVIEW",
        reviewerId: user.id,
        decision: "APPROVED",
      })
      .returning({ id: reviewLog.id });
    const [spot] = await db
      .insert(meetupSpots)
      .values({ name: "Append-only test spot", description: "Test fixture." })
      .returning({ id: meetupSpots.id });
    const [listing] = await db
      .insert(listings)
      .values({
        sellerId: user.id,
        title: "Append-only test listing",
        description: "Test fixture.",
        materials: "Test fixture.",
        photoUrl: "https://example.test/photo.webp",
        imagekitFileId: "test-file-id",
        currency: "MONEY",
        startingPrice: 1,
        meetupSpotId: spot.id,
        status: "ACTIVE",
        durationHours: config.AUCTION_DEFAULT_DURATION_HOURS,
        startsAt: new Date(),
        endsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      })
      .returning({ id: listings.id });
    const [bid] = await db
      .insert(bids)
      .values({ listingId: listing.id, bidderId: user.id, amount: 1 })
      .returning({ id: bids.id });
    const [event] = await db
      .insert(researchEvents)
      .values({ userId: user.id, phase: "ACTIVE", name: "session_started", payload: {} })
      .returning({ id: researchEvents.id });

    const appendOnlyRows = [
      {
        update: () => db.update(ledgerEntries).set({ meta: { changed: true } }).where(eq(ledgerEntries.id, ledgerEntry.id)),
        delete: () => db.delete(ledgerEntries).where(eq(ledgerEntries.id, ledgerEntry.id)),
      },
      {
        update: () => db.update(reviewLog).set({ note: "changed" }).where(eq(reviewLog.id, review.id)),
        delete: () => db.delete(reviewLog).where(eq(reviewLog.id, review.id)),
      },
      {
        update: () => db.update(bids).set({ amount: 2 }).where(eq(bids.id, bid.id)),
        delete: () => db.delete(bids).where(eq(bids.id, bid.id)),
      },
      {
        update: () => db.update(researchEvents).set({ payload: { changed: true } }).where(eq(researchEvents.id, event.id)),
        delete: () => db.delete(researchEvents).where(eq(researchEvents.id, event.id)),
      },
    ];

    for (const row of appendOnlyRows) {
      await expect(row.update()).rejects.toThrow();
      await expect(row.delete()).rejects.toThrow();
    }
  });
});