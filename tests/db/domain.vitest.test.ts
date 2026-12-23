import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";
import { config } from "@/server/config";
import { bids, listings, meetupSpots } from "@/server/db/schema/auction";
import { activityCategories, guides, proofCodes } from "@/server/db/schema/education";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { getGuide, listCategories } from "@/server/modules/education";
import { rewards } from "@/server/db/schema/rewards";
import { reviewLog, submissions } from "@/server/db/schema/submissions";
import { researchEvents } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { seedDatabase } from "@/server/db/seed/seedDatabase";
import { sponsors, weeklyTemplates } from "@/server/db/schema/challenges";
import { recordClientEvent, recordEvent } from "@/server/modules/study";
import { issueProofCode } from "@/server/modules/files";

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

  it("seeds survey-aligned guide copy and preserves edits on seed reruns", async () => {
    const db = getDb();
    const [plastic] = await db
      .select({ id: activityCategories.id, summary: activityCategories.summary })
      .from(activityCategories)
      .where(eq(activityCategories.name, "Plastic"));
    const [guide] = await db
      .select()
      .from(guides)
      .where(eq(guides.categoryId, plastic.id));
    const seededCopy = [
      guide.title,
      ...guide.steps,
      guide.commonMistakes,
      ...guide.whatCounts,
      ...guide.whatDoesnt,
    ].join(" ");

    expect(plastic.summary).toContain("rinse");
    expect(seededCopy).toMatch(/quick rinse/i);
    expect(seededCopy).toMatch(/local collection/i);
    expect(seededCopy).not.toMatch(/points?|rewards?/i);

    const categorySummaries = await db
      .select({ summary: activityCategories.summary })
      .from(activityCategories);
    const allGuides = await db.select().from(guides);
    const allEducationalCopy = [
      ...categorySummaries.map(({ summary }) => summary),
      ...allGuides.flatMap(({ title, steps, commonMistakes, whatCounts, whatDoesnt }) => [
        title,
        ...steps,
        commonMistakes,
        ...whatCounts,
        ...whatDoesnt,
      ]),
    ].join(" ");

    expect(allEducationalCopy).toMatch(/quick rinse/i);
    expect(allEducationalCopy).toMatch(/e-waste drop-off/i);
    expect(allEducationalCopy).toMatch(/compost food scraps/i);
    expect(allEducationalCopy).toMatch(/use less/i);
    expect(allEducationalCopy).toMatch(/local collection/i);
    expect(allEducationalCopy).not.toMatch(/points?|rewards?/i);

    await db
      .update(activityCategories)
      .set({ summary: "Hand-edited summary." })
      .where(eq(activityCategories.id, plastic.id));
    await db
      .update(guides)
      .set({
        steps: ["Hand-edited step."],
        commonMistakes: "Hand-edited mistake.",
        whatCounts: ["Hand-edited inclusion."],
        whatDoesnt: ["Hand-edited exclusion."],
      })
      .where(eq(guides.id, guide.id));

    await seedDatabase(db);

    const [editedCategory] = await db
      .select({ summary: activityCategories.summary })
      .from(activityCategories)
      .where(eq(activityCategories.id, plastic.id));
    const [editedGuide] = await db.select().from(guides).where(eq(guides.id, guide.id));

    expect(editedCategory.summary).toBe("Hand-edited summary.");
    expect(editedGuide).toMatchObject({
      steps: ["Hand-edited step."],
      commonMistakes: "Hand-edited mistake.",
      whatCounts: ["Hand-edited inclusion."],
      whatDoesnt: ["Hand-edited exclusion."],
    });
  });

  it("lists active categories and resolves only active categories with a guide", async () => {
    const db = getDb();
    const [inactiveCategory] = await db
      .insert(activityCategories)
      .values({
        name: "Inactive guide category",
        summary: "Not shown in the active guide list.",
        basePoints: 0,
        isActive: false,
      })
      .returning({ id: activityCategories.id });
    const [guideLessCategory] = await db
      .insert(activityCategories)
      .values({
        name: "Guide-less category",
        summary: "This active category has no guide yet.",
        basePoints: 0,
      })
      .returning({ id: activityCategories.id });

    const categories = await listCategories(db);
    const [seededCategory] = categories.filter((category) => category.name === "Plastic");
    const seededGuide = await getGuide(db, seededCategory.id);

    expect(categories.some((category) => category.id === inactiveCategory.id)).toBe(false);
    expect(categories.some((category) => category.id === guideLessCategory.id)).toBe(true);
    expect(seededGuide).toMatchObject({
      category: { id: seededCategory.id, name: "Plastic" },
      guide: { title: "Plastic recycling" },
    });
    await expect(getGuide(db, randomUUID())).resolves.toBeNull();
    await expect(getGuide(db, inactiveCategory.id)).resolves.toBeNull();
    await expect(getGuide(db, guideLessCategory.id)).resolves.toBeNull();
  });

  it("backfills legacy placeholders without replacing edited guide fields", async () => {
    const migration = await readFile(
      new URL("../../server/db/migrations/0004_guides_content.sql", import.meta.url),
      "utf8",
    );

    await getDb().transaction(async (tx) => {
      const categoryId = randomUUID();
      const editedCategoryId = randomUUID();
      await tx.execute(sql.raw(`
        CREATE TEMP TABLE activity_categories (
          id uuid PRIMARY KEY,
          name text NOT NULL
        ) ON COMMIT DROP
      `));
      await tx.execute(sql.raw(`
        CREATE TEMP TABLE guides (
          id uuid PRIMARY KEY,
          category_id uuid NOT NULL,
          title text NOT NULL,
          steps text[] NOT NULL,
          common_mistakes text NOT NULL
        ) ON COMMIT DROP
      `));
      await tx.execute(sql`
        INSERT INTO activity_categories (id, name)
        VALUES
          (${categoryId}::uuid, 'Paper & Cardboard'),
          (${editedCategoryId}::uuid, 'Hand-edited category')
      `);
      await tx.execute(sql`
        INSERT INTO guides (id, category_id, title, steps, common_mistakes)
        VALUES
          (
            ${randomUUID()}::uuid,
            ${categoryId}::uuid,
            'Placeholder guide: Paper and cardboard',
            ARRAY['Placeholder seed copy. Replace with approved EcoMate content before the pilot.']::text[],
            'Placeholder seed copy. Replace with approved EcoMate content before the pilot.'
          ),
          (
            ${randomUUID()}::uuid,
            ${editedCategoryId}::uuid,
            'My edited guide',
            ARRAY['Curated step.']::text[],
            'Curated common mistake.'
          )
      `);

      for (const statement of migration.split("--> statement-breakpoint")) {
        if (statement.trim()) {
          await tx.execute(sql.raw(statement));
        }
      }

      const categories = await tx
        .select({ name: activityCategories.name, summary: activityCategories.summary })
        .from(activityCategories);
      const migratedGuides = await tx
        .select({
          title: guides.title,
          steps: guides.steps,
          commonMistakes: guides.commonMistakes,
          whatCounts: guides.whatCounts,
          whatDoesnt: guides.whatDoesnt,
        })
        .from(guides);
      const migratedPlaceholder = migratedGuides.find((guide) => guide.title === "Paper and cardboard recycling");
      const editedGuide = migratedGuides.find((guide) => guide.title === "My edited guide");

      expect(categories).toContainEqual({
        name: "Paper & Cardboard",
        summary: "Learn to keep accepted paper and cardboard clean, dry, and ready for local collection.",
      });
      expect(migratedPlaceholder?.steps).toHaveLength(4);
      expect(migratedPlaceholder?.steps.join(" ")).toContain("clean and dry");
      expect(migratedPlaceholder?.whatCounts).toContain(
        "Clean, dry newspaper, office paper, and cardboard that local collection guidance accepts.",
      );
      expect(editedGuide).toMatchObject({
        steps: ["Curated step."],
        commonMistakes: "Curated common mistake.",
        whatCounts: ["Items listed as accepted in current local collection guidance."],
        whatDoesnt: ["Items excluded by local collection guidance or sent to a special drop-off."],
      });
    });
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

  it("reuses an active proof code and replaces it after expiry", async () => {
    const db = getDb();
    const [user] = await db
      .insert(users)
      .values({ clerkId: `proof-code-${randomUUID()}`, email: "proof-code@example.test" })
      .returning({ id: users.id });
    const now = new Date("2026-12-23T12:00:00.000Z");

    const first = await issueProofCode(db, user.id, now);
    const reused = await issueProofCode(db, user.id, new Date(now.getTime() + 1_000));
    const renewed = await issueProofCode(db, user.id, new Date(Date.parse(first.expiresAt) + 1));

    expect(reused).toEqual(first);
    expect(renewed.code).not.toBe(first.code);
    expect(Date.parse(renewed.expiresAt)).toBe(
      Date.parse(first.expiresAt) + config.PROOF_CODE_TTL_MINUTES * 60_000 + 1,
    );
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
      .values({
        name: "Append-only test category",
        summary: "Test category summary.",
        basePoints: 1,
      })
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