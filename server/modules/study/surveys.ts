import "server-only";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/server/db";
import { studySettings, surveyResponses } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import type { SurveySubmissionInput } from "@/shared/schemas/surveys";
import { recordEvent } from "./events";
import { scoreBaseline } from "./scoring";

type OpenSurveyPhase = "BASELINE" | "END" | "FOLLOW_UP" | null;

export async function getDueSurvey(
  db: Db,
  userId: string,
  openSurvey: OpenSurveyPhase,
): Promise<OpenSurveyPhase> {
  if (!openSurvey) {
    return null;
  }

  const [response] = await db
    .select({ id: surveyResponses.id })
    .from(surveyResponses)
    .where(
      and(
        eq(surveyResponses.userId, userId),
        eq(surveyResponses.phase, openSurvey),
      ),
    )
    .limit(1);

  return response ? null : openSurvey;
}

export async function submitSurvey(
  db: Db,
  user: typeof users.$inferSelect,
  input: SurveySubmissionInput,
): Promise<{ submitted: true }> {
  if (user.role !== "USER") {
    throw new AppError("FORBIDDEN");
  }

  if (!user.onboardedAt || !user.arm) {
    throw new AppError("ONBOARDING_REQUIRED");
  }

  return db.transaction(async (tx) => {
    const [settings] = await tx
      .select({ phase: studySettings.phase, openSurvey: studySettings.openSurvey })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .for("share");

    if (!settings) {
      throw new AppError("INTERNAL_ERROR");
    }

    if (settings.openSurvey !== input.phase) {
      throw new AppError("CONFLICT");
    }

    const scores = scoreBaseline(input.answers);
    const [response] = await tx
      .insert(surveyResponses)
      .values({
        userId: user.id,
        phase: input.phase,
        answers: input.answers,
        attitudeScore: scores.attitudeScore.toString(),
        knowledgeScore: scores.knowledgeScore.toString(),
      })
      .onConflictDoNothing({
        target: [surveyResponses.userId, surveyResponses.phase],
      })
      .returning({ id: surveyResponses.id });

    if (!response) {
      throw new AppError("CONFLICT");
    }

    await recordEvent(tx, user, settings.phase, {
      name: "survey_submitted",
      payload: { phase: input.phase },
    });

    return { submitted: true };
  });
}