import { z } from "zod";

export const meResponseSchema = z
  .object({
    id: z.string().uuid(),
    displayName: z.string().nullable(),
    role: z.enum(["USER", "ADMIN"]),
    arm: z.enum(["A", "B", "C"]).nullable(),
    balance: z.number().int().nonnegative().nullable(),
    onboardedAt: z.string().datetime().nullable(),
    phase: z.enum(["ACTIVE", "FOLLOW_UP"]),
    capabilities: z.array(z.string()),
    pseudonym: z.string().regex(/^[a-f\d]{12}$/).nullable(),
    unreadCount: z.number().int().nonnegative(),
    dueSurvey: z.enum(["BASELINE", "END", "FOLLOW_UP"]).nullable(),
  })
  .strict();

export const meApiResponseSchema = z.object({ data: meResponseSchema }).strict();

export type MeResponse = z.infer<typeof meResponseSchema>;