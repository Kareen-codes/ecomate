import { z } from "zod";

export const RESEARCH_EVENT_NAMES = [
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
] as const;

const emptyPayloadSchema = z.object({}).strict();
const uuidSchema = z.string().uuid();
const armSchema = z.enum(["A", "B", "C"]);
const phaseSchema = z.enum(["BASELINE", "END", "FOLLOW_UP"]);
const decisionSchema = z.enum(["APPROVED", "REJECTED"]);
const reasonCodeSchema = z.enum([
  "UNCLEAR_PHOTO",
  "CODE_NOT_VISIBLE",
  "WRONG_ACTION",
  "DUPLICATE",
]);

const sessionStartedEventSchema = z
  .object({ name: z.literal("session_started"), payload: emptyPayloadSchema })
  .strict();

const guideViewedEventSchema = z
  .object({
    name: z.literal("guide_viewed"),
    payload: z.object({ category: uuidSchema }).strict(),
  })
  .strict();

const submissionReviewedEventSchema = z
  .object({
    name: z.literal("submission_reviewed"),
    payload: z
      .object({
        submissionId: uuidSchema,
        decision: decisionSchema,
        reasonCode: reasonCodeSchema.optional(),
      })
      .strict()
      .superRefine(({ decision, reasonCode }, context) => {
        if (decision === "REJECTED" && !reasonCode) {
          context.addIssue({
            code: "custom",
            message: "A rejection requires a reason code.",
            path: ["reasonCode"],
          });
        }
      }),
  })
  .strict();

export const researchEventSchema = z.discriminatedUnion("name", [
  z.object({ name: z.literal("consent_accepted"), payload: emptyPayloadSchema }).strict(),
  z
    .object({
      name: z.literal("arm_assigned"),
      payload: z.object({ arm: armSchema }).strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("survey_submitted"),
      payload: z.object({ phase: phaseSchema }).strict(),
    })
    .strict(),
  sessionStartedEventSchema,
  guideViewedEventSchema,
  z
    .object({
      name: z.literal("submission_created"),
      payload: z.object({ submissionId: uuidSchema, category: uuidSchema }).strict(),
    })
    .strict(),
  submissionReviewedEventSchema,
  z
    .object({
      name: z.literal("submission_audited"),
      payload: z.object({ submissionId: uuidSchema, decision: decisionSchema }).strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("ecopoints_credited"),
      payload: z
        .object({
          requested: z.number().int().nonnegative(),
          credited: z.number().int().nonnegative(),
          clamped: z.boolean(),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("challenge_joined"),
      payload: z.object({ challengeId: uuidSchema }).strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("challenge_completed"),
      payload: z
        .object({ challengeId: uuidSchema, kind: z.enum(["weekly", "community"]) })
        .strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("reward_redeemed"),
      payload: z
        .object({ rewardId: uuidSchema, cost: z.number().int().nonnegative() })
        .strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("listing_created"),
      payload: z.object({ listingId: uuidSchema }).strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("listing_verified"),
      payload: z
        .object({
          listingId: uuidSchema,
          result: z.enum(["ACTIVE", "IN_REVIEW", "REJECTED"]),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("bid_placed"),
      payload: z
        .object({ listingId: uuidSchema, amount: z.number().int().nonnegative() })
        .strict(),
    })
    .strict(),
  z
    .object({
      name: z.literal("handover_confirmed"),
      payload: z
        .object({ listingId: uuidSchema, role: z.enum(["buyer", "seller"]) })
        .strict(),
    })
    .strict(),
]);

export const clientResearchEventSchema = z.discriminatedUnion("name", [
  sessionStartedEventSchema,
  guideViewedEventSchema,
]);

export type ResearchEventInput = z.infer<typeof researchEventSchema>;
export type ClientResearchEventInput = z.infer<typeof clientResearchEventSchema>;