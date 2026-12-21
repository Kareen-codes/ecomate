import { z } from "zod";
import { adminSummary } from "@/server/modules/study";
import { handle, ok } from "@/server/lib/http";

export const GET = handle(
  { access: "admin", schema: z.undefined() },
  async ({ db }) => ok(await adminSummary(db)),
);