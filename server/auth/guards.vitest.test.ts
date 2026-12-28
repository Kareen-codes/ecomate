import { describe, expect, it } from "vitest";
import { AppError } from "@/server/lib/AppError";
import { requireCapability, requireOnboarded, requireRole } from "./policies";
import { roleForEmail } from "./role";

function expectAccessError(
  action: () => void,
  code: AppError["code"],
  status: number,
): void {
  try {
    action();
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);

    if (error instanceof AppError) {
      expect(error.code).toBe(code);
      expect(error.status).toBe(status);
      return;
    }
  }

  throw new Error(`Expected ${code} (${status}).`);
}

describe("server authorization guards", () => {
  it("assigns ADMIN only from the normalized ADMIN_EMAILS allowlist", () => {
    expect(roleForEmail("Researcher@EcoMate.test", "member@ecomate.test, researcher@ecomate.test")).toBe(
      "ADMIN",
    );
    expect(roleForEmail("member@ecomate.test", "researcher@ecomate.test")).toBe("USER");
  });

  it("denies roles not present on the server-loaded user", () => {
    expectAccessError(() => requireRole({ role: "USER" }, "ADMIN"), "FORBIDDEN", 403);
    expect(() => requireRole({ role: "ADMIN" }, "ADMIN")).not.toThrow();
  });

  it("requires completed onboarding only for USER accounts", () => {
    expectAccessError(
      () => requireOnboarded({ role: "USER", arm: "A", onboardedAt: null }),
      "ONBOARDING_REQUIRED",
      403,
    );
    expectAccessError(
      () => requireOnboarded({ role: "ADMIN", arm: null, onboardedAt: null }),
      "FORBIDDEN",
      403,
    );
    expect(() =>
      requireOnboarded({ role: "USER", arm: "A", onboardedAt: new Date() }),
    ).not.toThrow();
  });

  it("checks capabilities against the stored arm and rejects ADMIN access", () => {
    expect(() =>
      requireCapability({ role: "USER", arm: "A", onboardedAt: null }, "guides"),
    ).not.toThrow();
    expect(() =>
      requireCapability({ role: "USER", arm: "B", onboardedAt: new Date() }, "wallet"),
    ).not.toThrow();
    expectAccessError(
      () => requireCapability({ role: "USER", arm: "A", onboardedAt: new Date() }, "wallet"),
      "FORBIDDEN",
      403,
    );
    expectAccessError(
      () => requireCapability({ role: "USER", arm: "A", onboardedAt: null }, "challenges"),
      "FORBIDDEN",
      403,
    );
    expectAccessError(
      () => requireCapability({ role: "ADMIN", arm: null, onboardedAt: null }, "guides"),
      "FORBIDDEN",
      403,
    );
  });
});