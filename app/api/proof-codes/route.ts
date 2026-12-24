import { z } from "zod";
import { handle, ok } from "@/server/lib/http";
import { proofCodeRateLimit } from "@/server/lib/rateLimit";
import { issueProofCode } from "@/server/modules/files";

export const POST = handle(
  {
    access: "user",
    onboarded: true,
    capability: "log",
    rateLimit: proofCodeRateLimit,
    schema: z.undefined(),
  },
  async ({ db, user }) => ok(await issueProofCode(db, user.id)),
);