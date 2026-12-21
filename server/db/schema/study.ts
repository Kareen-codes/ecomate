import "server-only";
import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { BaselineSurveyAnswers } from "@/shared/schemas/onboarding";
import { armEnum, eventNameEnum, phaseEnum, surveyPhaseEnum } from "./enums";
import { users } from "./users";

export const consents = pgTable(
  "consents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    textVersion: text("text_version").notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("consents_user_id_unique").on(table.userId)],
);

export const surveyResponses = pgTable(
  "survey_responses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    phase: surveyPhaseEnum("phase").notNull(),
    answers: jsonb("answers").$type<BaselineSurveyAnswers>().notNull(),
    attitudeScore: numeric("attitude_score").notNull(),
    knowledgeScore: numeric("knowledge_score").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("survey_responses_user_phase_unique").on(table.userId, table.phase),
    index("survey_responses_phase_created_at_idx").on(table.phase, table.createdAt),
  ],
);

export const studySettings = pgTable(
  "study_settings",
  {
    id: integer("id").primaryKey().default(1),
    phase: phaseEnum("phase").notNull().default("ACTIVE"),
    studyStart: date("study_start").notNull().default(sql`CURRENT_DATE`),
    openSurvey: surveyPhaseEnum("open_survey"),
  },
  (table) => [check("study_settings_singleton", sql`${table.id} = 1`)],
);

export const researchEvents = pgTable(
  "research_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    arm: armEnum("arm"),
    phase: phaseEnum("phase").notNull(),
    name: eventNameEnum("name").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("research_events_name_created_at_idx").on(table.name, table.createdAt)],
);