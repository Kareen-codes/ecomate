import "server-only";
import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { armEnum, rewardTypeEnum, roleEnum } from "./enums";

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clerkId: text("clerk_id").notNull().unique(),
    email: text("email").notNull(),
    displayName: text("display_name"),
    role: roleEnum("role").notNull().default("USER"),
    arm: armEnum("arm"),
    balance: integer("balance").notNull().default(0),
    held: integer("held").notNull().default(0),
    rewardPreferences: rewardTypeEnum("reward_preferences").array(),
    onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("users_balance_nonnegative", sql`${table.balance} >= 0`),
    check("users_held_nonnegative", sql`${table.held} >= 0 AND ${table.held} <= ${table.balance}`),
    uniqueIndex("users_display_name_lower_unique")
      .on(sql`lower(${table.displayName})`)
      .where(sql`${table.displayName} IS NOT NULL`),
  ],
);