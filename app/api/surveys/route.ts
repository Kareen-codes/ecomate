import { handle, ok } from "@/server/lib/http";
import { submitSurvey } from "@/server/modules/study";
import { surveySubmissionSchema } from "@/shared/schemas/surveys";

export const POST = handle(
  { access: "user", onboarded: true, schema: surveySubmissionSchema },
  async ({ db, user, body }) => ok(await submitSurvey(db, user, body)),
);