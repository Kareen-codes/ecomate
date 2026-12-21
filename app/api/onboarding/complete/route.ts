import { handle, ok } from "@/server/lib/http";
import { completeOnboarding } from "@/server/modules/study";
import { completeOnboardingSchema } from "@/shared/schemas/onboarding";

export const POST = handle(
  { access: "user", schema: completeOnboardingSchema },
  async ({ db, user, body }) =>
    ok(await completeOnboarding(db, user.id, body)),
);