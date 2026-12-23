import "server-only";
import { sql } from "drizzle-orm";
import { config } from "@/server/config";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const activityCategories = pgTable(
  "activity_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    summary: text("summary").notNull(),
    basePoints: integer("base_points").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("activity_categories_name_unique").on(table.name),
    check("activity_categories_base_points_nonnegative", sql`${table.basePoints} >= 0`),
  ],
);

export const guides = pgTable(
  "guides",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => activityCategories.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    steps: text("steps").array().notNull(),
    commonMistakes: text("common_mistakes").notNull(),
    whatCounts: text("what_counts").array().notNull(),
    whatDoesnt: text("what_doesnt").array().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("guides_category_title_unique").on(table.categoryId, table.title),
    index("guides_category_id_idx").on(table.categoryId),
    check(
      "guides_steps_max_four",
      sql`COALESCE(array_length(${table.steps}, 1), 0) <= ${sql.raw(String(config.GUIDE_STEP_MAX))}`,
    ),
  ],
);

export const proofCodes = pgTable(
  "proof_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    code: text("code").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("proof_codes_code_unique").on(table.code),
    index("proof_codes_user_expires_at_idx").on(table.userId, table.expiresAt),
  ],
);