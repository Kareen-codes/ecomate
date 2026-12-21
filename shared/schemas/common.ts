import { z } from "zod";

export const idParamSchema = z.object({ id: z.string().uuid() }).strict();

export const cursorQuerySchema = z
  .object({
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();