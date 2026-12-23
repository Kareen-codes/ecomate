import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/server/config";

const arcjetMocks = vi.hoisted(() => {
  const protect = vi.fn();
  return {
    arcjet: vi.fn(() => ({ protect })),
    fixedWindow: vi.fn((options) => options),
    protect,
  };
});

vi.mock("@arcjet/next", () => ({
  default: arcjetMocks.arcjet,
  fixedWindow: arcjetMocks.fixedWindow,
}));

describe("Feature 11 Arcjet limits", () => {
  let rateLimits: typeof import("@/server/lib/rateLimit");

  beforeEach(async () => {
    vi.stubEnv("ARCJET_KEY", "test-arcjet-key");
    vi.stubEnv("NODE_ENV", "development");
    arcjetMocks.protect.mockResolvedValue({ isDenied: () => false });
    vi.resetModules();
    rateLimits = await import("@/server/lib/rateLimit");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("uses separate named fixed-window limits keyed by the authenticated user", async () => {
    const request = new Request("https://ecomate.test/api/uploads/auth");

    expect(arcjetMocks.fixedWindow).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        characteristics: ["userId"],
        max: config.UPLOAD_AUTH_RATE_LIMIT_PER_MIN,
        mode: "DRY_RUN",
        window: "60s",
      }),
    );
    expect(arcjetMocks.fixedWindow).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        characteristics: ["userId"],
        max: config.PROOF_CODE_RATE_LIMIT_PER_MIN,
        mode: "DRY_RUN",
        window: "60s",
      }),
    );

    await rateLimits.uploadAuthRateLimit("clerk-user-id", request);
    expect(arcjetMocks.protect).toHaveBeenCalledWith(request, { userId: "clerk-user-id" });
  });

  it("turns an Arcjet denial into a rate-limited application error", async () => {
    arcjetMocks.protect.mockResolvedValue({ isDenied: () => true });

    await expect(
      rateLimits.proofCodeRateLimit(
        "clerk-user-id",
        new Request("https://ecomate.test/api/proof-codes", { method: "POST" }),
      ),
    ).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });
});