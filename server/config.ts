import "server-only";
import { CONSENT_VERSION } from "@/shared/content/consent";
import { POLL_INTERVALS_MS } from "@/shared/config";

export const ARM_ASSIGNMENT_LOCK_ID = 681470214;

export const config = {
  SLOT_BASE: 1,
  SLOT_PER_APPROVED: 3,
  SLOT_MAX: 3,
  SLOT_WINDOW_DAYS: 7,
  AI_PASS: 0.8,
  AI_REVIEW_MIN: 0.4,
  UPLOAD_MAX_BYTES: 5_000_000,
  UPLOAD_AUTH_RATE_LIMIT_PER_MIN: 10,
  PROOF_CODE_RATE_LIMIT_PER_MIN: 3,
  SUBMISSION_RATE_LIMIT_PER_MIN: 3,
  PROOF_FOLDER_PREFIX: "/proofs",
  BID_LIMIT_PER_MIN: 10,
  PERSONAL_CHALLENGE_CADENCE_DAYS: 7,
  TIMEZONE: "Africa/Lagos",
  AUCTION_DURATION_HOURS: [24, 48, 72],
  AUCTION_DEFAULT_DURATION_HOURS: 48,
  LISTING_FEE: 20,
  DAILY_EARN_CAP: 100,
  MIN_BID_INCREMENT: 5,
  AUDIT_SAMPLE_RATE: 0.2,
  ALLOWED_MIME: ["image/jpeg", "image/png", "image/webp"],
  GUIDE_STEP_MAX: 4,
  MEETUP_NOTE_MAX_CHARS: 200,
  COMMENT_MAX_CHARS: 500,
  PAY_WINDOW_HOURS: 72,
  CONSENT_VERSION,
  PROOF_CODE_LENGTH: 6,
  PROOF_CODE_TTL_MINUTES: 30,
  PROOF_CODE_ALPHABET: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  SIGNED_URL_TTL_SECONDS: 300,
  POLL_INTERVALS_MS,
} as const;

export const ARM_RULES = {
  A: { credit: "NONE", review: "AUDIT_SAMPLE" },
  B: { credit: "ON_SUBMIT", review: "AUDIT_SAMPLE" },
  C: { credit: "ON_APPROVAL", review: "ALWAYS" },
} as const;

export const CAPABILITIES = {
  A: ["guides", "log", "weekly"],
  B: ["guides", "log", "weekly", "wallet", "rewards", "auction"],
  C: [
    "guides",
    "log",
    "weekly",
    "challenges",
    "wallet",
    "rewards",
    "auction",
    "personalisation",
  ],
} as const;

export type StudyArm = keyof typeof CAPABILITIES;
export type Capability = (typeof CAPABILITIES)[StudyArm][number];

export function getCapabilities(arm: StudyArm | null): Capability[] {
  return arm ? [...CAPABILITIES[arm]] : [];
}

export function getProofFolderForUser(userId: string): string {
  return `${config.PROOF_FOLDER_PREFIX}/${userId}/`;
}