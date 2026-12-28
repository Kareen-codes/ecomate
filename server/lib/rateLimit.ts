import "server-only";
import arcjet, { fixedWindow } from "@arcjet/next";
import { config } from "@/server/config";
import { AppError } from "@/server/lib/AppError";

const mode = process.env.NODE_ENV === "production" ? "LIVE" : "DRY_RUN";

function createUserRateLimit(max: number): (clerkUserId: string, request: Request) => Promise<void> {
  const key = process.env.ARCJET_KEY;

  if (!key) {
    return async () => {
      if (process.env.NODE_ENV === "production") {
        throw new AppError("INTERNAL_ERROR");
      }
    };
  }

  const client = arcjet({
    key,
    rules: [
      fixedWindow({
        characteristics: ["userId"],
        max,
        mode,
        window: "60s",
      }),
    ],
  });

  return async (clerkUserId, request) => {
    const decision = await client.protect(request, { userId: clerkUserId });

    if (decision.isDenied()) {
      throw new AppError("RATE_LIMITED");
    }
  };
}

export const uploadAuthRateLimit = createUserRateLimit(config.UPLOAD_AUTH_RATE_LIMIT_PER_MIN);
export const proofCodeRateLimit = createUserRateLimit(config.PROOF_CODE_RATE_LIMIT_PER_MIN);
export const submissionRateLimit = createUserRateLimit(config.SUBMISSION_RATE_LIMIT_PER_MIN);