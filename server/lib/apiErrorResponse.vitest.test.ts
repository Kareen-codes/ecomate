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