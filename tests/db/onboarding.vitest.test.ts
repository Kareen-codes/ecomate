import { randomUUID } from "node:crypto";
import { and, count, eq, isNotNull } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ATTITUDE_QUESTIONS,
  ATTITUDE_SCALE,
  KNOWLEDGE_QUESTIONS,
  REWARD_PREFERENCES,
} from "@/shared/content/surveys";
import { CONSENT_VERSION } from "@/shared/content/consent";
import type { CompleteOnboardingInput } from "@/shared/schemas/onboarding";
import { getCapabilities } from "@/server/config";
import { consents, researchEvents, surveyResponses } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { KNOWLEDGE_ANSWER_KEY } from "@/server/modules/study/answer-key";
import { acceptConsent, completeOnboarding } from "@/server/modules/study/onboarding";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());

function makeAnswers(): CompleteOnboardingInput["survey"] {
  const knowledge = Object.fromEntries(
    KNOWLEDGE_QUESTIONS.map(({ id }) => {
      const answer = KNOWLEDGE_ANSWER_KEY[id];

      if (!answer) {
        throw new Error(`Missing knowledge answer for ${id}.`);
      }

      return [id, answer];
    }),
  );

  return {
    attitudes: Object.fromEntries(
      ATTITUDE_QUESTIONS.map(({ id }) => [id, ATTITUDE_SCALE[2].value]),
    ) as CompleteOnboardingInput["survey"]["attitudes"],
    knowledge: knowledge as CompleteOnboardingInput["survey"]["knowledge"],
  };
}

describe.skipIf(!testDatabaseConfigured)("onboarding persistence", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  async function createMember(arm: "A" | "B" | "C" | null = null) {
    const [member] = await getDb()
      .insert(users)
      .values({
        clerkId: `onboarding-${randomUUID()}`,
        email: `${randomUUID()}@example.test`,
        arm,
      })
      .returning();

    return member;
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
    vi.stubEnv("PSEUDONYM_SECRET", "test-onboarding-pseudonym-secret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("balances 30 sequential and 10 concurrent assignments within one member", async () => {
    const db = getDb();
    const sequentialMembers = await Promise.all(
      Array.from({ length: 30 }, () => createMember()),
    );

    for (const member of sequentialMembers) {
      await acceptConsent(db, member.id, CONSENT_VERSION);
    }

    const concurrentMembers = await Promise.all(
      Array.from({ length: 10 }, () => createMember()),
    );
    await Promise.all(
      concurrentMembers.map((member) => acceptConsent(db, member.id, CONSENT_VERSION)),
    );

    const rows = await db
      .select({ arm: users.arm, members: count() })
      .from(users)
      .where(and(eq(users.role, "USER"), isNotNull(users.arm)))
      .groupBy(users.arm);
    const armCounts: Record<"A" | "B" | "C", number> = { A: 0, B: 0, C: 0 };

    for (const row of rows) {
      if (row.arm) {
        armCounts[row.arm] = row.members;
      }
    }

    const values = Object.values(armCounts);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1);
  }, 15_000);

  it("preserves an existing arm and rejects consent a second time", async () => {
    const db = getDb();
    const member = await createMember("B");

    await acceptConsent(db, member.id, CONSENT_VERSION);
    await expect(acceptConsent(db, member.id, CONSENT_VERSION)).rejects.toMatchObject({
      code: "CONFLICT",
    });

    const [savedMember] = await db.select().from(users).where(eq(users.id, member.id));
    expect(savedMember.arm).toBe("B");
  });

  it("persists consent, baseline answers, completion, and all three events", async () => {
    const db = getDb();
    const member = await createMember();

    await acceptConsent(db, member.id, CONSENT_VERSION);
    const [assignedMember] = await db.select().from(users).where(eq(users.id, member.id));

    if (!assignedMember.arm) {
      throw new Error("Consent did not assign a study arm.");
    }

    const rewardPreferences = getCapabilities(assignedMember.arm).includes("personalisation")
      ? [REWARD_PREFERENCES[0].value]
      : undefined;

    await completeOnboarding(db, member.id, {
      survey: makeAnswers(),
      ...(rewardPreferences ? { rewardPreferences } : {}),
    });
    await expect(
      completeOnboarding(db, member.id, {
        survey: makeAnswers(),
        ...(rewardPreferences ? { rewardPreferences } : {}),
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    const [completedMember] = await db.select().from(users).where(eq(users.id, member.id));
    const consentRows = await db.select().from(consents).where(eq(consents.userId, member.id));
    const responses = await db.select().from(surveyResponses).where(eq(surveyResponses.userId, member.id));
    const events = await db.select().from(researchEvents).where(eq(researchEvents.userId, member.id));

    expect(completedMember.onboardedAt).toBeInstanceOf(Date);
    expect(consentRows).toHaveLength(1);
    expect(responses.map(({ phase }) => phase)).toEqual(["BASELINE"]);
    expect(events.map(({ name }) => name).sort()).toEqual([
      "arm_assigned",
      "consent_accepted",
      "survey_submitted",
    ]);
  });

  it.each(["A", "B"] as const)("rejects reward preferences for arm %s", async (arm) => {
    const db = getDb();
    const member = await createMember(arm);

    await db.insert(consents).values({ userId: member.id, textVersion: CONSENT_VERSION });

    await expect(
      completeOnboarding(db, member.id, {
        survey: makeAnswers(),
        rewardPreferences: [REWARD_PREFERENCES[0].value],
      }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });
});