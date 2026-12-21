import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { posthog } = vi.hoisted(() => ({
  posthog: { identify: vi.fn(), reset: vi.fn() },
}));

vi.mock("posthog-js", () => ({ default: posthog }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN", "test-project-token");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://posthog.example.test");
  posthog.identify.mockReset();
  posthog.reset.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("PostHog user identity", () => {
  it("identifies a USER by the 12-hex pseudonym and resets on cleanup", async () => {
    const { identifyPostHogUser } = await import("./usePostHogIdentity");
    const cleanup = identifyPostHogUser("USER", "abcdef123456");

    expect(posthog.identify).toHaveBeenCalledExactlyOnceWith("abcdef123456");
    expect(posthog.reset).not.toHaveBeenCalled();

    cleanup();

    expect(posthog.reset).toHaveBeenCalledExactlyOnceWith();
  });

  it("does not identify ADMIN or malformed pseudonyms", async () => {
    const { identifyPostHogUser } = await import("./usePostHogIdentity");

    identifyPostHogUser("ADMIN", null);
    identifyPostHogUser("USER", "raw-clerk-id");

    expect(posthog.identify).not.toHaveBeenCalled();
    expect(posthog.reset).toHaveBeenCalledTimes(2);
  });
});