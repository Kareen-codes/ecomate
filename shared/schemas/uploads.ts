import { z } from "zod";

export const uploadAuthApiResponseSchema = z.object({
  data: z.object({
    token: z.string().min(1),
    expire: z.number().int().positive(),
    signature: z.string().min(1),
    publicKey: z.string().min(1),
    folder: z.string().min(1),
    allowedMime: z.array(z.string().min(1)),
    maxBytes: z.number().int().positive(),
  }),
});

export type UploadAuth = z.infer<typeof uploadAuthApiResponseSchema>["data"];