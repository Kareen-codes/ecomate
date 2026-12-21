import "server-only";
import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { ledgerTypeEnum } from "./enums";
import { users } from "./users";

export const ledgerEntries = pgTable(
  "ledger_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    type: ledgerTypeEnum("type").notNull(),
    deltaBalance: integer("delta_balance").notNull(),
    deltaHeld: integer("delta_held").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    refType: text("ref_type").notNull(),
    refId: uuid("ref_id").notNull(),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("ledger_entries_idempotency_key_unique").on(table.idempotencyKey),
    index("ledger_entries_user_created_at_idx").on(table.userId, table.createdAt),
    check(
      "ledger_entries_deltas_match_type",
      sql`(
        (${table.type} = 'EARN' AND ${table.deltaBalance} >= 0 AND ${table.deltaHeld} = 0)
        OR (${table.type} = 'SPEND' AND ${table.deltaBalance} < 0 AND ${table.deltaHeld} = 0)
        OR (${table.type} = 'HOLD' AND ${table.deltaBalance} = 0 AND ${table.deltaHeld} > 0)
        OR (${table.type} = 'RELEASE' AND ${table.deltaBalance} = 0 AND ${table.deltaHeld} < 0)
        OR (${table.type} = 'TRANSFER' AND ${table.deltaBalance} <> 0 AND ${table.deltaHeld} = 0)
      )`,
    ),
  ],
);