import "server-only";
import { and, asc, count, eq, ne } from "drizzle-orm";
import type { CurrentUser } from "@/server/auth/getCurrentUser";
import { config } from "@/server/config";
import type { Db } from "@/server/db";
import { weeklyTemplates } from "@/server/db/schema/challenges";
import { studySettings } from "@/server/db/schema/study";
import { submissions } from "@/server/db/schema/submissions";
import { AppError } from "@/server/lib/AppError";
import { getStudyWeekIndex } from "@/server/lib/time";

type WeeklyQuery = Pick<Db, "select">;
type WeeklyTemplate = Readonly<{
  id: string;
  title: string;
  instruction: string;
  categoryId: string;
  points: number;
  targetCount: number;
}>;

export type CurrentWeekly = Readonly<{
  template: WeeklyTemplate;
  weekIndex: number;
}>;

export type WeeklyProgress = CurrentWeekly & Readonly<{
  count: number;
  target: number;
  done: boolean;
}>;

export async function currentWeekly(
  db: WeeklyQuery,
  now = new Date(),
): Promise<CurrentWeekly | null> {
  const [study] = await db
    .select({ phase: studySettings.phase, studyStart: studySettings.studyStart })
    .from(studySettings)
    .where(eq(studySettings.id, 1))
    .limit(1);

  if (!study) {
    throw new AppError("INTERNAL_ERROR");
  }

  if (study.phase === "FOLLOW_UP") {
    return null;
  }

  const templates = await db
    .select({
      id: weeklyTemplates.id,
      title: weeklyTemplates.title,
      instruction: weeklyTemplates.instruction,
      categoryId: weeklyTemplates.categoryId,
      points: weeklyTemplates.points,
      targetCount: weeklyTemplates.targetCount,
    })
    .from(weeklyTemplates)
    .where(eq(weeklyTemplates.isActive, true))
    .orderBy(asc(weeklyTemplates.createdAt), asc(weeklyTemplates.title), asc(weeklyTemplates.id));

  if (templates.length === 0) {
    return null;
  }

  const weekIndex = getStudyWeekIndex(study.studyStart, now, config.PERSONAL_CHALLENGE_CADENCE_DAYS);
  const template = templates[weekIndex % templates.length];

  if (!template) {
    throw new AppError("INTERNAL_ERROR");
  }

  return { template, weekIndex };
}

export async function weeklyProgress(
  db: Db,
  user: CurrentUser,
  now = new Date(),
): Promise<WeeklyProgress | null> {
  if (!user.arm) {
    throw new AppError("INTERNAL_ERROR");
  }

  const weekly = await currentWeekly(db, now);

  if (!weekly) {
    return null;
  }

  const conditions = [
    eq(submissions.userId, user.id),
    eq(submissions.templateId, weekly.template.id),
    eq(submissions.weekIndex, weekly.weekIndex),
    user.arm === "C" ? eq(submissions.status, "APPROVED") : ne(submissions.status, "REJECTED"),
  ];
  const [progress] = await db
    .select({ count: count() })
    .from(submissions)
    .where(and(...conditions));
  const submissionCount = progress?.count ?? 0;

  return {
    ...weekly,
    count: submissionCount,
    target: weekly.template.targetCount,
    done: submissionCount >= weekly.template.targetCount,
  };
}