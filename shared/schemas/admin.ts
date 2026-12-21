import { z } from "zod";

const armCountsSchema = z.object({ A: z.number().int().nonnegative(), B: z.number().int().nonnegative(), C: z.number().int().nonnegative() }).strict();

export const adminSummarySchema = z
  .object({
    reviewPendingCount: z.number().int().nonnegative(),
    auditPendingCount: z.number().int().nonnegative(),
    openAppealCount: z.number().int().nonnegative(),
    challengeCount: z.number().int().nonnegative(),
    sponsorCount: z.number().int().nonnegative(),
    usersPerArm: armCountsSchema,
    onboardedUserCount: z.number().int().nonnegative(),
    surveyResponsesPerPhase: z
      .object({
        BASELINE: z.number().int().nonnegative(),
        END: z.number().int().nonnegative(),
        FOLLOW_UP: z.number().int().nonnegative(),
      })
      .strict(),
    eventsPerArm: armCountsSchema,
    phase: z.enum(["ACTIVE", "FOLLOW_UP"]),
    openSurvey: z.enum(["BASELINE", "END", "FOLLOW_UP"]).nullable(),
  })
  .strict();

export const adminSummaryApiResponseSchema = z.object({ data: adminSummarySchema }).strict();

export type AdminSummary = z.infer<typeof adminSummarySchema>;