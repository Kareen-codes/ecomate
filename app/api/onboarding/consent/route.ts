import { handle, ok } from "@/server/lib/http";
import { acceptConsent } from "@/server/modules/study";
import { acceptConsentSchema } from "@/shared/schemas/onboarding";

export const POST = handle(
  { access: "user", schema: acceptConsentSchema },
  async ({ db, user, body }) =>
    ok(await acceptConsent(db, user.id, body.consentVersion)),
);