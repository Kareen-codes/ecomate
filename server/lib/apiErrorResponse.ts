import "server-only";
import { ZodError } from "zod";
import { AppError, type AppErrorCode } from "./AppError";

const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  UNAUTHENTICATED: "Sign in to continue.",
  ONBOARDING_REQUIRED: "Complete onboarding before continuing.",
  FORBIDDEN: "You do not have access to this feature.",
  VALIDATION_ERROR: "Please check your answers and try again.",
  NOT_FOUND: "The requested resource was not found.",
  CONFLICT: "This step has already been saved.",
  RATE_LIMITED: "Please wait a moment before trying again.",
  UPLOAD_INVALID: "The uploaded file could not be verified.",
  DISPLAY_NAME_REQUIRED: "Choose a display name before continuing.",
  PROOF_CODE_INVALID: "The proof code is invalid or has expired.",
  INSUFFICIENT_POINTS: "There are not enough available EcoPoints.",
  SLOT_LIMIT: "You have reached the listing limit for this period.",
  BID_TOO_LOW: "Your bid must be higher than the current bid.",
  LISTING_CLOSED: "This listing is no longer accepting bids.",
  INVALID_TRANSITION: "This item can no longer move to that status.",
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