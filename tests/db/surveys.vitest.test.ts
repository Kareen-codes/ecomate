import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ATTITUDE_QUESTIONS, ATTITUDE_SCALE, KNOWLEDGE_QUESTIONS } from "@/shared/content/surveys";
import type { SurveySubmissionInput } from "@/shared/schemas/surveys";
import { scoreBaseline } from "@/server/modules/study/scoring";
import { KNOWLEDGE_ANSWER_KEY } from "@/server/modules/study/answer-key";
import { getDueSurvey, submitSurvey } from "@/server/modules/study/surveys";
import { researchEvents, studySettings, surveyResponses } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { createTestDatabase, getTestDatabaseUrl, resetTestDatabase } from "./testDatabase";

const testDatabaseConfigured = Boolean(getTestDatabaseUrl());

function makeAnswers(): SurveySubmissionInput["answers"] {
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
      ATTITUDE_QUESTIONS.map(({ id }) => [id, ATTITUDE_SCALE[0].value]),
    ) as SurveySubmissionInput["answers"]["attitudes"],
    knowledge: knowledge as SurveySubmissionInput["answers"]["knowledge"],
  };
}

describe.skipIf(!testDatabaseConfigured)("survey submission", () => {
  let connection: ReturnType<typeof createTestDatabase> | undefined;

  function getDb() {
    if (!connection) {
      throw new Error("The test database connection was not initialized.");
    }

    return connection.db;
  }

  async function createMember(role: "USER" | "ADMIN" = "USER", onboarded = true) {
    const [member] = await getDb()
      .insert(users)
      .values({
        clerkId: `survey-${randomUUID()}`,
        email: `${randomUUID()}@example.test`,
        role,
        arm: "A",
        onboardedAt: onboarded ? new Date() : null,
      })
      .returning();

    return member;
  }

  beforeAll(() => {
    connection = createTestDatabase();
  });

  beforeEach(async () => {
    await resetTestDatabase(getDb());
    await getDb()
      .update(studySettings)
      .set({ openSurvey: "END" })
      .where(eq(studySettings.id, 1));
    vi.stubEnv("PSEUDONYM_SECRET", "test-survey-pseudonym-secret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await connection?.close();
  });

  it("stores one scored response and its research event in the same flow", async () => {
    const db = getDb();
    const member = await createMember();
    const answers = makeAnswers();
    const expectedScores = scoreBaseline(answers);

    await expect(getDueSurvey(db, member.id, "END")).resolves.toBe("END");
    await expect(submitSurvey(db, member, { phase: "END", answers })).resolves.toEqual({
      submitted: true,
    });
    await expect(getDueSurvey(db, member.id, "END")).resolves.toBeNull();

    const [response] = await db
      .select()
      .from(surveyResponses)
      .where(eq(surveyResponses.userId, member.id));
    const events = await db
      .select()
      .from(researchEvents)
      .where(eq(researchEvents.userId, member.id));

    expect(response.phase).toBe("END");
    expect(response.attitudeScore).toBe(String(expectedScores.attitudeScore));
    expect(response.knowledgeScore).toBe(String(expectedScores.knowledgeScore));
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe("survey_submitted");
    expect(events[0].payload).toEqual({ phase: "END" });
  });

  it("does not let a response from another phase satisfy the open survey", async () => {
    const db = getDb();
    const member = await createMember();
    const answers = makeAnswers();
    const scores = scoreBaseline(answers);

    await db.insert(surveyResponses).values({
      userId: member.id,
      phase: "BASELINE",
      answers,
      attitudeScore: scores.attitudeScore.toString(),
      knowledgeScore: scores.knowledgeScore.toString(),
    });

    await expect(getDueSurvey(db, member.id, "END")).resolves.toBe("END");
  });

  it("rejects a phase that is not open without writing a response or event", async () => {
    const db = getDb();
    const member = await createMember();

    await expect(
      submitSurvey(db, member, { phase: "FOLLOW_UP", answers: makeAnswers() }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(
      db.select().from(surveyResponses).where(eq(surveyResponses.userId, member.id)),
    ).resolves.toHaveLength(0);
    await expect(
      db.select().from(researchEvents).where(eq(researchEvents.userId, member.id)),
    ).resolves.toHaveLength(0);
  });

  it("rejects duplicate phase submissions without duplicating the event", async () => {
    const db = getDb();
    const member = await createMember();
    const input = { phase: "END" as const, answers: makeAnswers() };

    await submitSurvey(db, member, input);
    await expect(submitSurvey(db, member, input)).rejects.toMatchObject({
      code: "CONFLICT",
    });

    await expect(
      db.select().from(surveyResponses).where(eq(surveyResponses.userId, member.id)),
    ).resolves.toHaveLength(1);
    await expect(
      db.select().from(researchEvents).where(eq(researchEvents.userId, member.id)),
    ).resolves.toHaveLength(1);
  });

  it("rejects ADMIN and incomplete users", async () => {
    const admin = await createMember("ADMIN");
    const incomplete = await createMember("USER", false);
    const input = { phase: "END" as const, answers: makeAnswers() };

    await expect(submitSurvey(getDb(), admin, input)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(submitSurvey(getDb(), incomplete, input)).rejects.toMatchObject({
      code: "ONBOARDING_REQUIRED",
    });
  });
});