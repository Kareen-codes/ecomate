import "server-only";
import { sql } from "drizzle-orm";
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
import { photoKindEnum, reasonCodeEnum, submissionStatusEnum } from "./enums";
import { challenges, weeklyTemplates } from "./challenges";
import { activityCategories, proofCodes } from "./education";
import { users } from "./users";

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => activityCategories.id, { onDelete: "restrict" }),
    proofCodeId: uuid("proof_code_id")
      .notNull()
      .references(() => proofCodes.id, { onDelete: "restrict" }),
    status: submissionStatusEnum("status").notNull(),
    auditSelected: boolean("audit_selected").notNull().default(false),
    reasonCode: reasonCodeEnum("reason_code"),
    note: text("note"),
    challengeId: uuid("challenge_id").references(() => challenges.id, { onDelete: "restrict" }),
    templateId: uuid("template_id").references(() => weeklyTemplates.id, {
      onDelete: "restrict",
    }),
    weekIndex: integer("week_index"),
    creditedPoints: integer("credited_points").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("submissions_proof_code_id_unique").on(table.proofCodeId),
    index("submissions_status_created_at_idx").on(table.status, table.createdAt),
    index("submissions_user_created_at_idx").on(table.userId, table.createdAt),
    index("submissions_user_template_week_idx").on(table.userId, table.templateId, table.weekIndex),
    check(
      "submissions_reason_code_required",
      sql`${table.status} <> 'REJECTED' OR ${table.reasonCode} IS NOT NULL`,
    ),
    check(
      "submissions_template_week_pair",
      sql`(${table.templateId} IS NULL AND ${table.weekIndex} IS NULL) OR (${table.templateId} IS NOT NULL AND ${table.weekIndex} IS NOT NULL)`,
    ),
    check("submissions_credited_points_nonnegative", sql`${table.creditedPoints} >= 0`),
  ],
);

export const submissionPhotos = pgTable(
  "submission_photos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    kind: photoKindEnum("kind").notNull(),
    imagekitFileId: text("imagekit_file_id").notNull(),
    url: text("url").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("submission_photos_submission_kind_unique").on(table.submissionId, table.kind),
  ],
);

export const reviewLog = pgTable(
  "review_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "restrict" }),
    kind: text("kind").notNull(),
    reviewerId: uuid("reviewer_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    decision: text("decision").notNull(),
    reasonCode: reasonCodeEnum("reason_code"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("review_log_submission_review_unique")
      .on(table.submissionId)
      .where(sql`${table.kind} = 'REVIEW'`),
    index("review_log_submission_created_at_idx").on(table.submissionId, table.createdAt),
    check("review_log_kind_valid", sql`${table.kind} IN ('REVIEW', 'AUDIT')`),
    check("review_log_decision_valid", sql`${table.decision} IN ('APPROVED', 'REJECTED')`),
    check(
      "review_log_reason_code_required",
      sql`${table.decision} <> 'REJECTED' OR ${table.reasonCode} IS NOT NULL`,
    ),
  ],
);