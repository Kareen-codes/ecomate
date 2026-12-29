import { z } from "zod";

export const walletQuerySchema = z
  .object({
    cursor: z.string().min(1).max(512).optional(),
  })
  .strict();

export const walletEntrySchema = z
  .object({
    id: z.string().uuid(),
    type: z.enum(["EARN", "SPEND", "HOLD", "RELEASE", "TRANSFER"]),
    deltaBalance: z.number().int(),
    deltaHeld: z.number().int(),
    createdAt: z.string().datetime(),
  })
  .strict();

export const walletResponseSchema = z
  .object({
    balance: z.number().int().nonnegative(),
    held: z.number().int().nonnegative(),
    spendable: z.number().int().nonnegative(),
    capRemaining: z.number().int().min(0).max(100),
    entries: z.array(walletEntrySchema),
    nextCursor: z.string().min(1).max(512).nullable(),
  })
  .strict()
  .superRefine(({ balance, held, spendable }, context) => {
    if (held > balance) {
      context.addIssue({ code: "custom", message: "Held points cannot exceed the wallet balance.", path: ["held"] });
    }

    if (spendable !== balance - held) {
      context.addIssue({ code: "custom", message: "Spendable points must equal balance minus held.", path: ["spendable"] });
    }
  });

export const walletApiResponseSchema = z.object({ data: walletResponseSchema }).strict();

export type WalletResponse = z.infer<typeof walletResponseSchema>;
export type WalletEntry = z.infer<typeof walletEntrySchema>;