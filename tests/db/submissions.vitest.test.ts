import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/server/config";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";
import { activityCategories, proofCodes } from "@/server/db/schema/education";
import { ledgerEntries } from "@/server/db/schema/ledger";
import { weeklyTemplates } from "@/server/db/schema/challenges";
import { researchEvents, studySettings } from "@/server/db/schema/study";
import { submissionPhotos, submissions } from "@/server/db/schema/submissions";
import { users } from "@/server/db/schema/users";
import { currentWeekly, weeklyProgress } from "@/server/modules/challenges";
import { earn } from "@/server/modules/ledger";
import { create, type CreateSubmissionInput, type VerifiedSubmissionPhoto } from "@/server/modules/submissions";

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());
const testNow = new Date("2026-12-24T12:00:00.000Z");
vi.setConfig({ testTimeout: 30_000 });

describe.skipIf(!testDatabaseConfigured)("submission create database invariants", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  async function createUser(arm: "A" | "B" | "C") {
    const clerkId = `submission-${randomUUID()}`;
    const [user] = await getDb()
      .insert(users)
      .values({
        clerkId,
        email: `${clerkId}@example.test`,
        arm,
        onboardedAt: testNow,
      })
      .returning();

    return user;
  }

  async function getCategory(name = "Plastic") {
    const [category] = await getDb()
      .select({ id: activityCategories.id, basePoints: activityCategories.basePoints })
      .from(activityCategories)
      .where(eq(activityCategories.name, name))
      .limit(1);

    if (!category) {
      throw new Error(`Missing seeded category: ${name}`);
    }

    return category;
  }

  async function getWeekly() {
    await getDb()
      .update(studySettings)
      .set({ studyStart: "2026-12-01" })
      .where(eq(studySettings.id, 1));
    const weekly = await currentWeekly(getDb(), testNow);

    if (!weekly) {
      throw new Error("No current weekly template was available.");
    }

    return weekly;
  }

  async function addProofCode(
    userId: string,
    code = `CODE${randomUUID().replaceAll("-", "").slice(0, 8)}`,
    expiresAt = new Date(testNow.getTime() + 60_000),
    usedAt?: Date,
  ) {
    const [proofCode] = await getDb()
      .insert(proofCodes)
      .values({ userId, code: code.toUpperCase(), expiresAt, usedAt: usedAt ?? null })
      .returning();

    return proofCode;
  }

  function makeInput(
    categoryId: string,
    proofCode: string,
    templateId?: string,
    photos = [
      { kind: "WIDE" as const, fileId: `wide-${randomUUID()}` },
      { kind: "CLOSE_UP" as const, fileId: `close-${randomUUID()}` },
    ],
  ): CreateSubmissionInput {
    return {
      categoryId,
      proofCode,
      photos,
      ...(templateId ? { templateId } : {}),
    };
  }

  function verifiedPhotos(userId: string, input: CreateSubmissionInput): VerifiedSubmissionPhoto[] {
    return input.photos.map(({ kind, fileId }) => ({
      kind,
      fileId,
      filePath: `/proofs/${userId}/${fileId}.jpg`,
      mime: "image/jpeg",
      size: 1024,
    }));
  }

  async function createLog(
    user: Awaited<ReturnType<typeof createUser>>,
    options: Readonly<{ templateId?: string; categoryName?: string; random?: () => number }> = {},
  ) {
    const category = await getCategory(options.categoryName);
    const proofCode = await addProofCode(user.id);
    const input = makeInput(category.id, proofCode.code, options.templateId);

    return create(getDb(), user, input, verifiedPhotos(user.id, input), {
      now: testNow,
      random: options.random ?? (() => 1),
    });
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
    vi.stubEnv("PSEUDONYM_SECRET", "submission-integration-test-secret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("selects a cadence-based active template and returns no template during FOLLOW_UP", async () => {
    const db = getDb();
    const weekly = await getWeekly();
    const user = await createUser("B");
    const progress = await weeklyProgress(db, user, testNow);

    expect(weekly.weekIndex).toBe(3);
    expect(progress).toMatchObject({
      template: { id: weekly.template.id, targetCount: 3 },
      weekIndex: 3,
      count: 0,
      target: 3,
      done: false,
    });

    await db.update(studySettings).set({ phase: "FOLLOW_UP" }).where(eq(studySettings.id, 1));

    await expect(currentWeekly(db, testNow)).resolves.toBeNull();
    await expect(weeklyProgress(db, user, testNow)).resolves.toBeNull();
  }, 30_000);

  it("stores each arm's status and applies category credit only to Arm B", async () => {
    const db = getDb();
    const category = await getCategory();
    const armASelected = await createUser("A");
    const armAUnselected = await createUser("A");
    const armBSelected = await createUser("B");
    const armC = await createUser("C");

    const selectedA = await createLog(armASelected, { random: () => 0 });
    const unselectedA = await createLog(armAUnselected, { random: () => 1 });
    const selectedB = await createLog(armBSelected, { random: () => 0 });
    const pendingC = await createLog(armC);
    const savedByResult = await Promise.all(
      [selectedA, unselectedA, selectedB, pendingC].map((result) =>
        db.select().from(submissions).where(eq(submissions.id, result.submissionId)),
      ),
    );
    const ledger = await db.select().from(ledgerEntries);

    expect(selectedA.status).toBe("PENDING");
    expect(unselectedA.status).toBe("UNREVIEWED");
    expect(selectedB.status).toBe("PENDING");
    expect(pendingC.status).toBe("PENDING");
    expect(savedByResult.map(([row]) => row?.auditSelected)).toEqual([true, false, true, false]);
    expect(selectedB.creditedPoints).toBe(category.basePoints);
    expect(ledger).toHaveLength(1);
    expect(ledger[0]).toMatchObject({ userId: armBSelected.id, type: "EARN", deltaBalance: category.basePoints });
    expect(ledger.some(({ userId }) => userId === armASelected.id || userId === armAUnselected.id || userId === armC.id)).toBe(false);
  }, 30_000);

  it("replays a matching consumed-code retry and rejects payload mismatches", async () => {
    const db = getDb();
    const user = await createUser("B");
    const category = await getCategory("Plastic");
    const otherCategory = await getCategory("Glass");
    const proofCode = await addProofCode(user.id);
    const input = makeInput(category.id, proofCode.code);
    const verified = verifiedPhotos(user.id, input);
    const first = await create(db, user, input, verified, { now: testNow, random: () => 1 });
    const retry = await create(db, user, input, verified, { now: testNow, random: () => 0 });
    const changedCategory = { ...input, categoryId: otherCategory.id };
    const changedPhotos = makeInput(category.id, proofCode.code);

    await expect(create(db, user, changedCategory, verified, { now: testNow })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(
      create(db, user, changedPhotos, verifiedPhotos(user.id, changedPhotos), { now: testNow }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    const savedSubmissions = await db.select().from(submissions).where(eq(submissions.userId, user.id));
    const savedPhotos = await db
      .select()
      .from(submissionPhotos)
      .where(eq(submissionPhotos.submissionId, first.submissionId));
    const userLedger = await db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, user.id));
    const userEvents = await db.select().from(researchEvents).where(eq(researchEvents.userId, user.id));

    expect(retry).toEqual(first);
    expect(savedSubmissions).toHaveLength(1);
    expect(savedPhotos).toHaveLength(2);
    expect(userLedger).toHaveLength(1);
    expect(userEvents.filter(({ name }) => name === "submission_created")).toHaveLength(1);
  }, 30_000);

  it("rejects foreign, expired, and consumed-without-submission proof codes", async () => {
    const db = getDb();
    const owner = await createUser("A");
    const otherUser = await createUser("A");
    const category = await getCategory();
    const foreignCode = await addProofCode(owner.id);
    const expiredCode = await addProofCode(
      otherUser.id,
      `EXPIRED${randomUUID().replaceAll("-", "").slice(0, 6)}`,
      new Date(testNow.getTime() - 1),
    );
    const orphanedCode = await addProofCode(
      otherUser.id,
      `USED${randomUUID().replaceAll("-", "").slice(0, 8)}`,
      new Date(testNow.getTime() + 60_000),
      testNow,
    );

    for (const [user, code] of [
      [otherUser, foreignCode.code],
      [otherUser, expiredCode.code],
      [otherUser, orphanedCode.code],
    ] as const) {
      const input = makeInput(category.id, code);

      await expect(
        create(db, user, input, verifiedPhotos(user.id, input), { now: testNow, random: () => 1 }),
      ).rejects.toMatchObject({ code: "PROOF_CODE_INVALID" });
    }
  }, 30_000);

  it("rolls proof-code consumption back when a weekly template is stale", async () => {
    const db = getDb();
    const user = await createUser("A");
    const current = await getWeekly();
    const [stale] = await db
      .select({ id: weeklyTemplates.id })
      .from(weeklyTemplates)
      .where(sql`${weeklyTemplates.id} <> ${current.template.id}::uuid`)
      .limit(1);
    const category = await getCategory();
    const proofCode = await addProofCode(user.id);
    const input = makeInput(category.id, proofCode.code, stale.id);

    await expect(
      create(db, user, input, verifiedPhotos(user.id, input), { now: testNow, random: () => 1 }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    const [savedCode] = await db.select().from(proofCodes).where(eq(proofCodes.id, proofCode.id));
    const savedRows = await db.select().from(submissions).where(eq(submissions.userId, user.id));

    expect(savedCode.usedAt).toBeNull();
    expect(savedRows).toHaveLength(0);
  }, 30_000);

  it("clamps the Arm B category credit while recording the actual credited amount", async () => {
    const db = getDb();
    const user = await createUser("B");
    const referenceId = randomUUID();
    await db.transaction((tx) =>
      earn(
        tx,
        user.id,
        config.DAILY_EARN_CAP - 5,
        `submission-test-cap:${randomUUID()}`,
        { refType: "submission", refId: referenceId },
      ),
    );

    const result = await createLog(user, { categoryName: "Metal" });
    const [savedSubmission] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, result.submissionId));
    const categoryEntry = await db
      .select()
      .from(ledgerEntries)
      .where(eq(ledgerEntries.idempotencyKey, `submission:${result.submissionId}`));
    const [snapshot] = await db.select({ balance: users.balance }).from(users).where(eq(users.id, user.id));

    expect(result.creditedPoints).toBe(5);
    expect(savedSubmission.creditedPoints).toBe(5);
    expect(categoryEntry).toHaveLength(1);
    expect(categoryEntry[0]?.deltaBalance).toBe(5);
    expect(snapshot.balance).toBe(config.DAILY_EARN_CAP);
  });

  it("allows FOLLOW_UP submissions without weekly linkage and writes a zero-credit earn", async () => {
    const db = getDb();
    const user = await createUser("B");
    const weekly = await getWeekly();
    const category = await getCategory();
    await db.update(studySettings).set({ phase: "FOLLOW_UP" }).where(eq(studySettings.id, 1));

    await expect(createLog(user, { templateId: weekly.template.id })).rejects.toMatchObject({ code: "CONFLICT" });
    const accepted = await createLog(user);
    const [entry] = await db
      .select()
      .from(ledgerEntries)
      .where(eq(ledgerEntries.idempotencyKey, `submission:${accepted.submissionId}`));
    const [savedSubmission] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, accepted.submissionId));

    expect(entry).toMatchObject({ type: "EARN", deltaBalance: 0 });
    expect(savedSubmission).toMatchObject({ templateId: null, weekIndex: null, creditedPoints: 0 });
    expect(await db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, user.id))).toHaveLength(1);
    expect(category.basePoints).toBeGreaterThan(0);
  });

  it("serializes concurrent final weekly submissions and emits one completion event and bonus", async () => {
    const db = getDb();
    const user = await createUser("B");
    const weekly = await getWeekly();

    await createLog(user, { templateId: weekly.template.id });
    await createLog(user, { templateId: weekly.template.id });

    const results = await Promise.allSettled([
      createLog(user, { templateId: weekly.template.id }),
      createLog(user, { templateId: weekly.template.id }),
    ]);
    const successful = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");
    const matchingRows = await db
      .select()
      .from(submissions)
      .where(
        and(
          eq(submissions.userId, user.id),
          eq(submissions.templateId, weekly.template.id),
          eq(submissions.weekIndex, weekly.weekIndex),
        ),
      );
    const bonusEntries = await db
      .select()
      .from(ledgerEntries)
      .where(eq(ledgerEntries.idempotencyKey, `weekly:${user.id}:${weekly.weekIndex}`));
    const completionEvents = await db
      .select()
      .from(researchEvents)
      .where(and(eq(researchEvents.userId, user.id), eq(researchEvents.name, "challenge_completed")));

    expect(successful).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]).toMatchObject({ status: "rejected", reason: { code: "CONFLICT" } });
    expect(matchingRows).toHaveLength(3);
    expect(bonusEntries).toHaveLength(1);
    expect(bonusEntries[0]?.deltaBalance).toBe(weekly.template.points);
    expect(completionEvents).toHaveLength(1);
    await expect(weeklyProgress(db, user, testNow)).resolves.toMatchObject({ count: 3, done: true });
  });

  it("records the Arm A weekly completion once without awarding points", async () => {
    const db = getDb();
    const user = await createUser("A");
    const weekly = await getWeekly();

    await createLog(user, { templateId: weekly.template.id, random: () => 1 });
    await createLog(user, { templateId: weekly.template.id, random: () => 1 });
    await createLog(user, { templateId: weekly.template.id, random: () => 1 });

    const completionEvents = await db
      .select()
      .from(researchEvents)
      .where(and(eq(researchEvents.userId, user.id), eq(researchEvents.name, "challenge_completed")));

    expect(completionEvents).toHaveLength(1);
    expect(completionEvents[0]?.payload).toEqual({ challengeId: weekly.template.id, kind: "weekly" });
    await expect(db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, user.id))).resolves.toHaveLength(0);
  });
});