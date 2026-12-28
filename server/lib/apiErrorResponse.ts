import "server-only";
import { ZodError } from "zod";
import { AppError, type AppErrorCode } from "./AppError";

const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  UNAUTHENTICATED: "Sign in to continue.",
  ONBOARDING_REQUIRED: "Complete onboarding before continuing.",
  FORBIDDEN: "You do not have access to this feature.",
  VALIDATION_ERROR: "The request is missing required information or contains invalid values.",
  NOT_FOUND: "The requested item could not be found or is no longer available.",
  CONFLICT: "This action conflicts with the current state. Refresh and try again.",
  RATE_LIMITED: "Too many requests. Wait a moment, then try again.",
  UPLOAD_INVALID: "One or more uploaded photos could not be verified. Select a valid image and try again.",
  DISPLAY_NAME_REQUIRED: "Choose a display name before continuing.",
  PROOF_CODE_INVALID: "This proof code is invalid, expired, or already used. Request a new code and try again.",
  INSUFFICIENT_POINTS: "There are not enough spendable EcoPoints to complete this action.",
  SLOT_LIMIT: "You have reached the maximum number of listings for this period.",
  BID_TOO_LOW: "Your bid must be higher than the current bid.",
  LISTING_CLOSED: "This listing is closed and cannot accept bids.",
  INVALID_TRANSITION: "This item can no longer be changed to that status.",
  INTERNAL_ERROR: "Something went wrong. Please try again.",
};

export function apiErrorResponse(error: unknown, context: string): Response {
  if (error instanceof ZodError) {
    error = new AppError("VALIDATION_ERROR");
  }

  if (error instanceof AppError) {
    return Response.json(
      { error: { code: error.code, message: ERROR_MESSAGES[error.code] } },
      { status: error.status },
    );
  }

  console.error(`[${context}] Unexpected error`, error);
  return Response.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: ERROR_MESSAGES.INTERNAL_ERROR,
      },
    },
    { status: 500 },
  );
}