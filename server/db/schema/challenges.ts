import "server-only";
import { sql } from "drizzle-orm";
import { config } from "@/server/config";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { challengeTypeEnum } from "./enums";
import { activityCategories } from "./education";
import { users } from "./users";

export const sponsors = pgTable(
  "sponsors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    logoUrl: text("logo_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("sponsors_name_unique").on(table.name)],
);

export const challenges = pgTable(
  "challenges",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sponsorId: uuid("sponsor_id")
      .notNull()
      .references(() => sponsors.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    type: challengeTypeEnum("type").notNull(),
    categoryId: uuid("category_id").references(() => activityCategories.id, {
      onDelete: "restrict",
    }),
    target: integer("target").notNull(),
    rewardPoints: integer("reward_points").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    meetupNote: text("meetup_note"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("challenges_status_starts_at_idx").on(table.startsAt, table.endsAt),
    check("challenges_target_positive", sql`${table.target} > 0`),
    check("challenges_reward_points_nonnegative", sql`${table.rewardPoints} >= 0`),
    check("challenges_start_before_end", sql`${table.startsAt} < ${table.endsAt}`),
    check(
      "challenges_meetup_note_max_200",
      sql`${table.meetupNote} IS NULL OR char_length(${table.meetupNote}) <= ${sql.raw(String(config.MEETUP_NOTE_MAX_CHARS))}`,
    ),
  ],
);

export const challengeMembers = pgTable(
  "challenge_members",
  {
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "restrict" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ name: "challenge_members_pk", columns: [table.challengeId, table.userId] }),
    index("challenge_members_user_id_idx").on(table.userId),
  ],
);

export const challengeComments = pgTable(
  "challenge_comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("challenge_comments_challenge_created_at_idx").on(table.challengeId, table.createdAt),
    check(
      "challenge_comments_body_max_500",
      sql`char_length(${table.body}) <= ${sql.raw(String(config.COMMENT_MAX_CHARS))}`,
    ),
  ],
);

export const weeklyTemplates = pgTable(
  "weekly_templates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    instruction: text("instruction").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => activityCategories.id, { onDelete: "restrict" }),
    points: integer("points").notNull(),
    targetCount: integer("target_count").notNull().default(3),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("weekly_templates_title_unique").on(table.title),
    check("weekly_templates_points_nonnegative", sql`${table.points} >= 0`),
    check("weekly_templates_target_count_positive", sql`${table.targetCount} > 0`),
  ],
);