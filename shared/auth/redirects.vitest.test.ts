import { describe, expect, it } from "vitest";
import { signInRedirectTarget, signInUrl } from "./redirects";

describe("sign-in return URLs", () => {
  it("preserves the Log destination in a safe Clerk redirect URL", () => {
    expect(signInUrl("/log")).toBe("/sign-in?redirect_url=%2Flog");
    expect(signInRedirectTarget("/log")).toBe("/log");
  });

  it("ignores unapproved return destinations", () => {
    expect(signInUrl("https://example.test/")).toBe("/sign-in");
    expect(signInRedirectTarget("https://example.test/")).toBe("/onboarding");
    expect(signInRedirectTarget(["/log", "/home"])).toBe("/onboarding");
  });
});