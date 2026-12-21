import "server-only";
import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import {
  appeals,
  bids,
  handovers,
  listings,
  meetupSpots,
} from "./schema/auction";
import {
  challengeComments,
  challengeMembers,
  challenges,
  sponsors,
  weeklyTemplates,
} from "./schema/challenges";
import { activityCategories, guides, proofCodes } from "./schema/education";
import { ledgerEntries } from "./schema/ledger";
import { notifications } from "./schema/notifications";
import { redemptions, rewards, badges, userBadges } from "./schema/rewards";
import { reviewLog, submissionPhotos, submissions } from "./schema/submissions";
import { consents, researchEvents, studySettings, surveyResponses } from "./schema/study";
import { users } from "./schema/users";

const schema = {
  users,
  consents,
  studySettings,
  surveyResponses,
  researchEvents,
  activityCategories,
  guides,
  proofCodes,
  submissions,
  submissionPhotos,
  reviewLog,
  sponsors,
  challenges,
  challengeMembers,
  challengeComments,
  weeklyTemplates,
  ledgerEntries,
  rewards,
  redemptions,
  badges,
  userBadges,
  meetupSpots,
  listings,
  bids,
  handovers,
  appeals,
  notifications,
};

export type Db = NeonDatabase<typeof schema>;

export function createDb(
  connectionString = process.env.DATABASE_URL,
): { db: Db; close: () => Promise<void> } {

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to access EcoMate data.");
  }

  const pool = new Pool({ connectionString });
  const db = drizzle({ client: pool, schema });

  return { db, close: () => pool.end() };
}

export async function withDb<T>(run: (db: Db) => Promise<T>): Promise<T> {
  const { db, close } = createDb();

  try {
    return await run(db);
  } finally {
    await close();
  }
}