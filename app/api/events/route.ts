import { handle, ok } from "@/server/lib/http";
import { recordClientEvent } from "@/server/modules/study";
import { clientResearchEventSchema } from "@/shared/schemas/events";

export const POST = handle(
  { access: "user", onboarded: true, schema: clientResearchEventSchema },
  async ({ db, user, body }) => {
    await recordClientEvent(db, user, body);
    return ok({ recorded: true });
  },
);