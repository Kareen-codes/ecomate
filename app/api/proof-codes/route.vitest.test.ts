import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({
  after: async (callback: () => Promise<void>) => callback(),
}));

vi.mock("@/server/auth/session", () => ({
  getSessionUserId: async () => "clerk-user-id",
}));

vi.mock("@/server/auth/guards", () => ({
  requireUser: async () => ({ id: "user-id" }),
}));

vi.mock("@/server/auth/policies", () => ({
  requireCapability: vi.fn(),
  requireOnboarded: vi.fn(),
  requireRole: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  createDb: () => ({ db: {}, close: async () => {} }),
}));

vi.mock("@/server/lib/rateLimit", () => ({
  proofCodeRateLimit: async () => {},
}));

vi.mock("@/server/lib/requestContext", () => ({
  withRequestContext: (callback: (context: { events: unknown[] }) => Promise<unknown>) =>
    callback({ events: [] }),
}));

vi.mock("@/server/lib/posthog", () => ({ mirrorEvents: vi.fn() }));

vi.mock("@/server/modules/files", () => ({
  issueProofCode: async () => ({ code: "ABC234", expiresAt: "2026-12-28T20:00:00.000Z" }),
}));

import { POST } from "./route";

describe("POST /api/proof-codes", () => {
  it.each([
    ["without a body", () => new Request("http://localhost/api/proof-codes", { method: "POST" })],
    [
      "with an empty request stream",
      () => new Request("http://localhost/api/proof-codes", { method: "POST", body: "" }),
    ],
  ])("issues a code for a bodyless request (%s)", async (_description, makeRequest) => {
    const response = await POST(makeRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { code: "ABC234" } });
  });

  it("keeps rejecting malformed JSON bodies", async () => {
    const response = await POST(
      new Request("http://localhost/api/proof-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
  });
});