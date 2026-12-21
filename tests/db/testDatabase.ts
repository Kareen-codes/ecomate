import { config as loadEnv } from "dotenv";
import { sql } from "drizzle-orm";
import { createDb, type Db } from "@/server/db";
import { seedDatabase } from "@/server/db/seed/seedDatabase";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

function getDatabaseLocator(connectionString: string): string {
  const url = new URL(connectionString);

  return `${url.hostname.toLowerCase()}${url.pathname}`;
}

export function getTestDatabaseUrl(): string | null {
  const testDatabaseUrl = process.env.DATABASE_URL_TEST;

  if (!testDatabaseUrl) {
    return null;
  }

  const developmentDatabaseUrl = process.env.DATABASE_URL;

  if (
    developmentDatabaseUrl &&
    getDatabaseLocator(developmentDatabaseUrl) === getDatabaseLocator(testDatabaseUrl)
  ) {
    throw new Error("DATABASE_URL_TEST must point to a dedicated test database.");
  }

  return testDatabaseUrl;
}

export function createTestDatabase(): { db: Db; close: () => Promise<void> } {
  const connectionString = getTestDatabaseUrl();

  if (!connectionString) {
    throw new Error("DATABASE_URL_TEST is required for database integration tests.");
  }

  return createDb(connectionString);
}

export async function resetTestDatabase(db: Db): Promise<void> {
  await db.execute(sql.raw(`
    TRUNCATE TABLE
      public.notifications,
      public.appeals,
      public.handovers,
      public.bids,
      public.listings,
      public.meetup_spots,
      public.user_badges,
      public.badges,
      public.redemptions,
      public.rewards,
      public.ledger_entries,
      public.weekly_templates,
      public.challenge_comments,
      public.challenge_members,
      public.challenges,
      public.sponsors,
      public.review_log,
      public.submission_photos,
      public.submissions,
      public.proof_codes,
      public.guides,
      public.activity_categories,
      public.research_events,
      public.survey_responses,
      public.study_settings,
      public.consents,
      public.users
    RESTART IDENTITY
  `));

  await seedDatabase(db);
}