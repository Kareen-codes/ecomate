import "server-only";
import { and, count, eq, isNotNull } from "drizzle-orm";
import type { StudyArm } from "@/server/config";
import type { Db } from "@/server/db";
import { challenges, sponsors } from "@/server/db/schema/challenges";
import { appeals } from "@/server/db/schema/auction";
import { researchEvents, studySettings, surveyResponses } from "@/server/db/schema/study";
import { surveyPhaseEnum } from "@/server/db/schema/enums";
import { submissions } from "@/server/db/schema/submissions";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import type { AdminSummary } from "@/shared/schemas/admin";

type SurveyPhase = (typeof surveyPhaseEnum.enumValues)[number];

export async function adminSummary(db: Db): Promise<AdminSummary> {
  const [reviewPending] = await db
    .select({ count: count() })
    .from(submissions)
    .where(and(eq(submissions.status, "PENDING"), eq(submissions.auditSelected, false)));
  const [auditPending] = await db
    .select({ count: count() })
    .from(submissions)
    .where(and(eq(submissions.status, "PENDING"), eq(submissions.auditSelected, true)));
  const [openAppeals] = await db
    .select({ count: count() })
    .from(appeals)
    .where(eq(appeals.status, "OPEN"));
  const [challengeCount] = await db.select({ count: count() }).from(challenges);
  const [sponsorCount] = await db.select({ count: count() }).from(sponsors);
  const [onboardedUsers] = await db
    .select({ count: count() })
    .from(users)
    .where(and(eq(users.role, "USER"), isNotNull(users.onboardedAt)));
  const usersByArmRows = await db
    .select({ arm: users.arm, count: count() })
    .from(users)
    .where(and(eq(users.role, "USER"), isNotNull(users.arm)))
    .groupBy(users.arm);
  const surveyRows = await db
    .select({ phase: surveyResponses.phase, count: count() })
    .from(surveyResponses)
    .groupBy(surveyResponses.phase);
  const eventRows = await db
    .select({ arm: researchEvents.arm, count: count() })
    .from(researchEvents)
    .where(isNotNull(researchEvents.arm))
    .groupBy(researchEvents.arm);
  const [study] = await db
    .select({ phase: studySettings.phase, openSurvey: studySettings.openSurvey })
    .from(studySettings)
    .limit(1);

  if (!study) {
    throw new AppError("INTERNAL_ERROR");
  }

  const usersPerArm: Record<StudyArm, number> = { A: 0, B: 0, C: 0 };

  for (const row of usersByArmRows) {
    if (row.arm) {
      usersPerArm[row.arm] = row.count;
    }
  }

  const surveyResponsesPerPhase: Record<SurveyPhase, number> = {
    BASELINE: 0,
    END: 0,
    FOLLOW_UP: 0,
  };

  for (const row of surveyRows) {
    surveyResponsesPerPhase[row.phase] = row.count;
  }

  const eventsPerArm: Record<StudyArm, number> = { A: 0, B: 0, C: 0 };

  for (const row of eventRows) {
    if (row.arm) {
      eventsPerArm[row.arm] = row.count;
    }
  }

  return {
    reviewPendingCount: reviewPending?.count ?? 0,
    auditPendingCount: auditPending?.count ?? 0,
    openAppealCount: openAppeals?.count ?? 0,
    challengeCount: challengeCount?.count ?? 0,
    sponsorCount: sponsorCount?.count ?? 0,
    usersPerArm,
    onboardedUserCount: onboardedUsers?.count ?? 0,
    surveyResponsesPerPhase,
    eventsPerArm,
    phase: study.phase,
    openSurvey: study.openSurvey,
  };
}