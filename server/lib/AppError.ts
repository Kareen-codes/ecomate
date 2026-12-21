import "server-only";

export type AppErrorCode =
  | "UNAUTHENTICATED"
  | "ONBOARDING_REQUIRED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "UPLOAD_INVALID"
  | "DISPLAY_NAME_REQUIRED"
  | "PROOF_CODE_INVALID"
  | "INSUFFICIENT_POINTS"
  | "SLOT_LIMIT"
  | "BID_TOO_LOW"
  | "LISTING_CLOSED"
  | "INVALID_TRANSITION"
  | "INTERNAL_ERROR";

const ERROR_STATUSES: Record<AppErrorCode, number> = {
  UNAUTHENTICATED: 401,
  ONBOARDING_REQUIRED: 403,
  FORBIDDEN: 403,
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  UPLOAD_INVALID: 400,
  DISPLAY_NAME_REQUIRED: 409,
  PROOF_CODE_INVALID: 409,
  INSUFFICIENT_POINTS: 409,
  SLOT_LIMIT: 409,
  BID_TOO_LOW: 409,
  LISTING_CLOSED: 409,
  INVALID_TRANSITION: 409,
  INTERNAL_ERROR: 500,
};

export class AppError extends Error {
  readonly status: number;

  constructor(readonly code: AppErrorCode, status = ERROR_STATUSES[code]) {
    super(code);
    this.status = status;
    this.name = "AppError";
  }
}