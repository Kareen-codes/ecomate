import "server-only";
import { and, asc, eq } from "drizzle-orm";
import type { Db } from "@/server/db";
import { activityCategories, guides } from "@/server/db/schema/education";

export type GuideCategorySummary = Readonly<{
  id: string;
  name: string;
  summary: string;
}>;

export type CategoryGuide = Readonly<{
  category: GuideCategorySummary;
  guide: Readonly<{
    title: string;
    steps: string[];
    commonMistakes: string;
    whatCounts: string[];
    whatDoesnt: string[];
  }>;
}>;

export async function listCategories(db: Db): Promise<GuideCategorySummary[]> {
  return db
    .select({
      id: activityCategories.id,
      name: activityCategories.name,
      summary: activityCategories.summary,
    })
    .from(activityCategories)
    .where(eq(activityCategories.isActive, true))
    .orderBy(asc(activityCategories.name));
}

export async function getGuide(db: Db, categoryId: string): Promise<CategoryGuide | null> {
  const [result] = await db
    .select({
      category: {
        id: activityCategories.id,
        name: activityCategories.name,
        summary: activityCategories.summary,
      },
      guide: {
        title: guides.title,
        steps: guides.steps,
        commonMistakes: guides.commonMistakes,
        whatCounts: guides.whatCounts,
        whatDoesnt: guides.whatDoesnt,
      },
    })
    .from(activityCategories)
    .innerJoin(guides, eq(guides.categoryId, activityCategories.id))
    .where(and(eq(activityCategories.id, categoryId), eq(activityCategories.isActive, true)))
    .orderBy(asc(guides.createdAt))
    .limit(1);

  return result ?? null;
}