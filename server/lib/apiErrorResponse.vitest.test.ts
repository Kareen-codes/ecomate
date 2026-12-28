import { describe, expect, it, vi } from "vitest";
import { AppError } from "./AppError";
import { apiErrorResponse } from "./apiErrorResponse";

describe("API error responses", () => {
  it("maps authorization errors to the documented status and safe message", async () => {
    const response = apiErrorResponse(new AppError("FORBIDDEN"), "GET /api/me");

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: { code: "FORBIDDEN", message: "You do not have access to this feature." },
    });
  });

  it("returns actionable messages for validation and proof-code failures", async () => {
    const invalidRequest = apiErrorResponse(
      new AppError("VALIDATION_ERROR"),
      "POST /api/proof-codes",
    );
    const invalidCode = apiErrorResponse(new AppError("PROOF_CODE_INVALID"), "POST /api/submissions");

    expect(await invalidRequest.json()).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "The request is missing required information or contains invalid values.",
      },
    });
    expect(await invalidCode.json()).toEqual({
      error: {
        code: "PROOF_CODE_INVALID",
        message:
          "This proof code is invalid, expired, or already used. Request a new code and try again.",
      },
    });
  });

  it("does not expose unexpected error details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    try {
      const response = apiErrorResponse(
        new Error("sensitive database detail"),
        "GET /api/me",
      );

      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({
        error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
      });
      expect(log).toHaveBeenCalledOnce();
    } finally {
      log.mockRestore();
    }
  });
});