import "server-only";
import { pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["USER", "ADMIN"]);
export const armEnum = pgEnum("arm", ["A", "B", "C"]);
export const phaseEnum = pgEnum("phase", ["ACTIVE", "FOLLOW_UP"]);
export const surveyPhaseEnum = pgEnum("survey_phase", ["BASELINE", "END", "FOLLOW_UP"]);
export const rewardTypeEnum = pgEnum("reward_type", ["AIRTIME", "DATA", "VOUCHER", "GIFT_CARD"]);
export const submissionStatusEnum = pgEnum("submission_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "UNREVIEWED",
]);
export const reasonCodeEnum = pgEnum("reason_code", [
  "UNCLEAR_PHOTO",
  "CODE_NOT_VISIBLE",
  "WRONG_ACTION",
  "DUPLICATE",
]);
export const photoKindEnum = pgEnum("photo_kind", ["WIDE", "CLOSE_UP"]);
export const challengeTypeEnum = pgEnum("challenge_type", [
  "QUANTITY",
  "ACTION",
  "COMMUNITY",
]);
export const ledgerTypeEnum = pgEnum("ledger_type", ["EARN", "SPEND", "HOLD", "RELEASE", "TRANSFER"]);
export const currencyEnum = pgEnum("currency", ["ECOPOINTS", "MONEY"]);
export const listingStatusEnum = pgEnum("listing_status", [
  "PENDING_AI",
  "IN_REVIEW",
  "ACTIVE",
  "REJECTED",
  "EXPIRED",
  "AWAITING_HANDOVER",
  "COMPLETED",
  "FAILED",
]);
export const appealStatusEnum = pgEnum("appeal_status", ["OPEN", "UPHELD", "DENIED"]);
export const eventNameEnum = pgEnum("event_name", [
  "consent_accepted",
  "arm_assigned",
  "survey_submitted",
  "session_started",
  "guide_viewed",
  "submission_created",
  "submission_reviewed",
  "submission_audited",
  "ecopoints_credited",
  "challenge_joined",
  "challenge_completed",
  "reward_redeemed",
  "listing_created",
  "listing_verified",
  "bid_placed",
  "handover_confirmed",
]);