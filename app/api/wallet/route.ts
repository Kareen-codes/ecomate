import { z } from "zod";
import { handle, ok } from "@/server/lib/http";
import { getWallet } from "@/server/modules/ledger";
import { walletQuerySchema } from "@/shared/schemas/wallet";

export const GET = handle(
  {
    access: "user",
    onboarded: true,
    capability: "wallet",
    schema: z.undefined(),
    query: walletQuerySchema,
  },
  async ({ db, user, query }) => ok(await getWallet(db, user.id, query.cursor)),
);