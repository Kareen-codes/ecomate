import { describe, expect, it, vi } from "vitest";

const routeState = vi.hoisted(() => ({ options: undefined as Record<string, unknown> | undefined }));

vi.mock("@/server/lib/http", () => ({
  handle: (options: Record<string, unknown>) => {
    routeState.options = options;
    return async () => Response.json({ data: {} });
  },
  ok: (data: unknown) => Response.json({ data }),
}));

vi.mock("@/server/modules/ledger", () => ({ getWallet: vi.fn() }));

import { GET } from "./route";

describe("GET /api/wallet access boundary", () => {
  it("configures the central handler to require an onboarded USER with wallet capability", () => {
    expect(routeState.options).toMatchObject({ access: "user", onboarded: true, capability: "wallet" });
  });

  it("exports a GET route handler", () => {
    expect(GET).toBeTypeOf("function");
  });
});