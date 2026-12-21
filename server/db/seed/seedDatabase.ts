import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "@/server/db";
import { meetupSpots } from "@/server/db/schema/auction";
import { sponsors, weeklyTemplates } from "@/server/db/schema/challenges";
import { activityCategories, guides } from "@/server/db/schema/education";
import { rewards } from "@/server/db/schema/rewards";
import { studySettings } from "@/server/db/schema/study";
import {
  activityCategorySeeds,
  guideSeeds,
  meetupSpotSeeds,
  rewardSeeds,
  sponsorSeeds,
  weeklyTemplateSeeds,
} from "./content";

export async function seedDatabase(db: Db): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.insert(activityCategories).values(activityCategorySeeds).onConflictDoNothing();

    const categories = await tx
      .select({ id: activityCategories.id, name: activityCategories.name })
      .from(activityCategories);
    const categoryIds = new Map(categories.map(({ id, name }) => [name, id]));

    await tx
      .insert(guides)
      .values(
        guideSeeds.map(({ categoryName, ...guide }) => {
          const categoryId = categoryIds.get(categoryName);

          if (!categoryId) {
            throw new Error(`Missing seed category: ${categoryName}`);
          }

          return { ...guide, categoryId };
        }),
      )
      .onConflictDoNothing();

    await tx
      .insert(weeklyTemplates)
      .values(
        weeklyTemplateSeeds.map(({ categoryName, ...template }) => {
          const categoryId = categoryIds.get(categoryName);

          if (!categoryId) {
            throw new Error(`Missing seed category: ${categoryName}`);
          }

          return { ...template, categoryId };
        }),
      )
      .onConflictDoNothing();

    await tx.insert(meetupSpots).values(meetupSpotSeeds).onConflictDoNothing();
    await tx.insert(rewards).values(rewardSeeds.map((reward) => ({ ...reward }))).onConflictDoNothing();
    await tx.insert(sponsors).values(sponsorSeeds).onConflictDoNothing();
    await tx
      .insert(studySettings)
      .values({ id: 1, phase: "ACTIVE", studyStart: sql`CURRENT_DATE` })
      .onConflictDoNothing();
  });
}