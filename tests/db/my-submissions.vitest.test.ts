import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";
import { weeklyTemplates } from "@/server/db/schema/challenges";
import { activityCategories, proofCodes } from "@/server/db/schema/education";
import { submissionPhotos, submissions } from "@/server/db/schema/submissions";
import { users } from "@/server/db/schema/users";
import { listOwn } from "@/server/modules/submissions";

const signedUrlMock = vi.hoisted(() => vi.fn((path: string) => `https://images.example.test/${encodeURIComponent(path)}`));

vi.mock("@/server/modules/files", () => ({ signedUrl: signedUrlMock }));

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());
const testNow = new Date("2026-12-24T12:00:00.000Z");
vi.setConfig({ testTimeout: 30_000 });

type SeedStatus = typeof submissions.$inferSelect.status;
type SeedReason = Exclude<typeof submissions.$inferSelect.reasonCode, null>;
type SubmissionSeed = Readonly<{
  status: SeedStatus;
  index: number;
  reasonCode?: SeedReason;
  auditSelected?: boolean;
  creditedPoints?: number;
  templateId?: string;
}>;

describe.skipIf(!testDatabaseConfigured)("my submissions database invariants", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  async function createUser(arm: "A" | "B" | "C"): Promise<typeof users.$inferSelect> {
    const clerkId = `my-submissions-${randomUUID()}`;
    const [user] = await getDb()
      .insert(users)
      .values({ clerkId, email: `${clerkId}@example.test`, arm, onboardedAt: testNow })
      .returning();

    if (!user) {
      throw new Error("Could not create the submission-list test user.");
    }

    return user;
  }

  async function getCategory(): Promise<Readonly<{ id: string; name: string }>> {
    const [category] = await getDb()
      .select({ id: activityCategories.id, name: activityCategories.name })
      .from(activityCategories)
      .limit(1);

    if (!category) {
      throw new Error("The test database has no activity category.");
    }

    return category;
  }

  async function getWeeklyTemplateId(): Promise<string> {
    const [template] = await getDb()
      .select({ id: weeklyTemplates.id })
      .from(weeklyTemplates)
      .where(eq(weeklyTemplates.isActive, true))
      .limit(1);

    if (!template) {
      throw new Error("The test database has no active weekly template.");
    }

    return template.id;
  }

  async function seedSubmissions(
    user: typeof users.$inferSelect,
    categoryId: string,
    seeds: readonly SubmissionSeed[],
  ): Promise<readonly typeof submissions.$inferSelect[]> {
    if (seeds.length === 0) {
      return [];
    }

    const proofRows = await getDb()
      .insert(proofCodes)
      .values(
        seeds.map(() => ({
          userId: user.id,
          code: `MS${randomUUID().replaceAll("-", "").slice(0, 20)}`,
          expiresAt: new Date(testNow.getTime() + 60_000),
          usedAt: testNow,
        })),
      )
      .returning();
    const submissionValues: (typeof submissions.$inferInsert)[] = [];

    for (const [index, seed] of seeds.entries()) {
      const proofRow = proofRows[index];

      if (!proofRow) {
        throw new Error("A proof-code row was not returned.");
      }

      submissionValues.push({
        userId: user.id,
        categoryId,
        proofCodeId: proofRow.id,
        status: seed.status,
        auditSelected: seed.auditSelected ?? false,
        reasonCode: seed.status === "REJECTED" ? seed.reasonCode ?? "DUPLICATE" : null,
        creditedPoints: seed.creditedPoints ?? 0,
        createdAt: new Date(testNow.getTime() - seed.index * 1_000),
        templateId: seed.templateId ?? null,
        weekIndex: seed.templateId ? 0 : null,
      });
    }

    const rows = await getDb().insert(submissions).values(submissionValues).returning();
    const photoValues = rows.flatMap(({ id, userId }) => {
      const fileId = `submission-photo-${randomUUID()}`;

      return [
        {
          submissionId: id,
          kind: "WIDE" as const,
          imagekitFileId: fileId,
          url: `/proofs/${userId}/${fileId}.jpg`,
        },
        {
          submissionId: id,
          kind: "CLOSE_UP" as const,
          imagekitFileId: `${fileId}-close`,
          url: `/proofs/${userId}/${fileId}-close.jpg`,
        },
      ];
    });

    await getDb().insert(submissionPhotos).values(photoValues);
    return rows;
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
    signedUrlMock.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("keeps other users out across status filters, cursor pages, and foreign cursors", async () => {
    const db = getDb();
    const userA = await createUser("C");
    const userB = await createUser("C");
    const category = await getCategory();
    const aRows = await seedSubmissions(userA, category.id, [
      ...Array.from({ length: 25 }, (_, index): SubmissionSeed => ({
        status: "PENDING",
        index,
      })),
      ...Array.from({ length: 3 }, (_, index): SubmissionSeed => ({
        status: "APPROVED",
        index: index + 25,
      })),
    ]);
    await seedSubmissions(
      userB,
      category.id,
      Array.from({ length: 22 }, (_, index): SubmissionSeed => ({ status: "PENDING", index })),
    );

    const allFirstPage = await listOwn(db, userA, {});

    if (!allFirstPage.nextCursor) {
      throw new Error("Expected a second owner-scoped page.");
    }

    const allSecondPage = await listOwn(db, userA, { cursor: allFirstPage.nextCursor });
    const allIds = [...allFirstPage.entries, ...allSecondPage.entries].map(({ id }) => id);
    const pendingFirstPage = await listOwn(db, userA, { status: "PENDING" });

    if (!pendingFirstPage.nextCursor) {
      throw new Error("Expected another page for the pending filter.");
    }

    const pendingSecondPage = await listOwn(db, userA, {
      status: "PENDING",
      cursor: pendingFirstPage.nextCursor,
    });
    const userBPending = await listOwn(db, userB, { status: "PENDING" });

    if (!userBPending.nextCursor) {
      throw new Error("Expected a cursor belonging only to user B.");
    }

    await expect(
      listOwn(db, userA, { status: "PENDING", cursor: userBPending.nextCursor }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });

    expect(allFirstPage.entries).toHaveLength(20);
    expect(allSecondPage.entries).toHaveLength(8);
    expect(allIds).toHaveLength(28);
    expect(new Set(allIds)).toHaveProperty("size", aRows.length);
    expect(allIds.every((id) => aRows.some((row) => row.id === id))).toBe(true);
    expect(pendingFirstPage.entries).toHaveLength(20);
    expect(pendingSecondPage.entries).toHaveLength(5);
    expect([...pendingFirstPage.entries, ...pendingSecondPage.entries].every(({ status }) => status === "PENDING")).toBe(true);
    expect(allFirstPage.statusCounts).toEqual({ all: 28, pending: 25, approved: 3, rejected: 0 });
  });

  it("normalizes internal audit outcomes for Arm A and never returns points or reason codes", async () => {
    const db = getDb();
    const user = await createUser("A");
    const category = await getCategory();
    await seedSubmissions(user, category.id, [
      { status: "PENDING", index: 0, auditSelected: true, creditedPoints: 50 },
      { status: "REJECTED", index: 1, auditSelected: true, creditedPoints: 50, reasonCode: "CODE_NOT_VISIBLE" },
    ]);

    const result = await listOwn(db, user, {});

    expect(result.entries).toHaveLength(2);
    expect(result.entries.every(({ status }) => status === "UNREVIEWED")).toBe(true);
    expect(result.entries.every((entry) => !("creditedPoints" in entry))).toBe(true);
    expect(result.entries.every((entry) => !("rejectionGuidance" in entry))).toBe(true);
    expect(result.statusFilters).toEqual([]);
    expect(result.statusCounts).toBeNull();
    expect(result.hasPending).toBe(false);
    expect(JSON.stringify(result)).not.toContain("auditSelected");
    expect(JSON.stringify(result)).not.toContain("CODE_NOT_VISIBLE");

    await expect(listOwn(db, user, { status: "REJECTED" })).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("returns safe status filters, counts, rejection guidance, and signed WIDE thumbnails for Arm C", async () => {
    const db = getDb();
    const user = await createUser("C");
    const category = await getCategory();
    const templateId = await getWeeklyTemplateId();
    const rows = await seedSubmissions(user, category.id, [
      { status: "PENDING", index: 0, templateId },
      { status: "APPROVED", index: 1, creditedPoints: 15 },
      { status: "REJECTED", index: 2, reasonCode: "CODE_NOT_VISIBLE" },
    ]);

    const result = await listOwn(db, user, {});
    const approved = await listOwn(db, user, { status: "APPROVED" });
    const rejected = result.entries.find(({ status }) => status === "REJECTED");
    const pending = result.entries.find(({ status }) => status === "PENDING");

    expect(result.statusFilters).toEqual(["PENDING", "APPROVED", "REJECTED"]);
    expect(result.statusCounts).toEqual({ all: 3, pending: 1, approved: 1, rejected: 1 });
    expect(result.hasPending).toBe(true);
    expect(result.entries).toHaveLength(3);
    expect(approved.entries.map(({ status }) => status)).toEqual(["APPROVED"]);
    expect(rejected?.rejectionGuidance).toBe(
      "Write the code on paper and keep it readable in the close-up photo.",
    );
    expect(rejected).not.toHaveProperty("reasonCode");
    expect(pending?.contextLabel).toBe("Weekly personal challenge");
    expect(pending?.thumbnailUrl).toContain(encodeURIComponent(`/proofs/${user.id}/`));
    expect(rows.some(({ id }) => id === pending?.id)).toBe(true);
    expect(signedUrlMock).toHaveBeenCalledTimes(4);
  });

  it("returns wallet-visible credited points for Arm B while hiding audit status", async () => {
    const db = getDb();
    const user = await createUser("B");
    const category = await getCategory();
    await seedSubmissions(user, category.id, [
      { status: "PENDING", index: 0, auditSelected: true, creditedPoints: 12 },
    ]);

    const result = await listOwn(db, user, {});

    expect(result.entries).toHaveLength(1);
    expect(result.entries[0]).toMatchObject({ status: "UNREVIEWED", creditedPoints: 12 });
    expect(result.statusCounts).toBeNull();
    expect(result.hasPending).toBe(false);
    expect(JSON.stringify(result)).not.toContain("auditSelected");
  });
});