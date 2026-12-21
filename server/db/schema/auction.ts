import "server-only";
import { sql } from "drizzle-orm";
import { config } from "@/server/config";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { appealStatusEnum, currencyEnum, listingStatusEnum } from "./enums";
import { ledgerEntries } from "./ledger";
import { users } from "./users";

export const meetupSpots = pgTable(
  "meetup_spots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("meetup_spots_name_unique").on(table.name)],
);

export const listings = pgTable(
  "listings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    materials: text("materials").notNull(),
    photoUrl: text("photo_url").notNull(),
    imagekitFileId: text("imagekit_file_id").notNull(),
    currency: currencyEnum("currency").notNull(),
    startingPrice: integer("starting_price").notNull(),
    currentBid: integer("current_bid"),
    highestBidderId: uuid("highest_bidder_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    meetupSpotId: uuid("meetup_spot_id")
      .notNull()
      .references(() => meetupSpots.id, { onDelete: "restrict" }),
    status: listingStatusEnum("status").notNull().default("PENDING_AI"),
    aiResult: jsonb("ai_result").$type<Record<string, unknown>>(),
    durationHours: integer("duration_hours").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("listings_status_ends_at_idx").on(table.status, table.endsAt),
    index("listings_seller_created_at_idx").on(table.sellerId, table.createdAt),
    check("listings_starting_price_positive", sql`${table.startingPrice} > 0`),
    check(
      "listings_current_bid_not_below_starting_price",
      sql`${table.currentBid} IS NULL OR ${table.currentBid} >= ${table.startingPrice}`,
    ),
    check(
      "listings_highest_bidder_matches_current_bid",
      sql`(${table.currentBid} IS NULL AND ${table.highestBidderId} IS NULL) OR (${table.currentBid} IS NOT NULL AND ${table.highestBidderId} IS NOT NULL)`,
    ),
    check(
      "listings_duration_allowed",
      sql`${table.durationHours} IN (${sql.raw(config.AUCTION_DURATION_HOURS.join(", "))})`,
    ),
    check(
      "listings_start_end_pair",
      sql`(${table.startsAt} IS NULL AND ${table.endsAt} IS NULL) OR (${table.startsAt} IS NOT NULL AND ${table.endsAt} IS NOT NULL AND ${table.endsAt} > ${table.startsAt})`,
    ),
  ],
);

export const bids = pgTable(
  "bids",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "restrict" }),
    bidderId: uuid("bidder_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    amount: integer("amount").notNull(),
    holdEntryId: uuid("hold_entry_id").references(() => ledgerEntries.id, {
      onDelete: "restrict",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("bids_listing_amount_desc_idx").on(table.listingId, table.amount.desc()),
    check("bids_amount_positive", sql`${table.amount} > 0`),
  ],
);

export const handovers = pgTable(
  "handovers",
  {
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "restrict" }),
    buyerId: uuid("buyer_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    buyerConfirmedAt: timestamp("buyer_confirmed_at", { withTimezone: true }),
    sellerConfirmedAt: timestamp("seller_confirmed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ name: "handovers_listing_id_pk", columns: [table.listingId] })],
);

export const appeals = pgTable(
  "appeals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "restrict" }),
    message: text("message"),
    status: appealStatusEnum("status").notNull().default("OPEN"),
    decidedBy: uuid("decided_by").references(() => users.id, { onDelete: "restrict" }),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("appeals_listing_id_unique").on(table.listingId)],
);