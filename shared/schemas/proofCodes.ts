import { z } from "zod";

export const proofCodeApiResponseSchema = z.object({
  data: z.object({
    code: z.string().min(1),
    expiresAt: z.string().datetime(),
  }),
});

export type ProofCode = z.infer<typeof proofCodeApiResponseSchema>["data"];