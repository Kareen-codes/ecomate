import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MirroredResearchEvent } from "@/server/lib/requestContext";

const { posthogClient } = vi.hoisted(() => ({
  posthogClient: { captureImmediate: vi.fn() },
}));

vi.mock("posthog-node", () => ({
  PostHog: vi.fn(function PostHogMock() {
    return posthogClient;
  }),
}));

const event: MirroredResearchEvent = {
  name: "session_started",
  payload: {},
  arm: "A",
  phase: "ACTIVE",
  pseudonym: "abcdef123456",
};

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN", "test-project-token");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://posthog.example.test");
  posthogClient.captureImmediate.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("PostHog research-event mirror", () => {
  it("captures only the pseudonym, fixed event properties, and validated payload", async () => {
    const { mirrorEvents } = await import("./posthog");

    await mirrorEvents([event]);

    expect(posthogClient.captureImmediate).toHaveBeenCalledWith({
      distinctId: event.pseudonym,
      event: event.name,
      properties: { arm: event.arm, phase: event.phase },
    });
    expect(posthogClient.captureImmediate.mock.calls[0][0]).not.toHaveProperty(
      "properties.userId",
    );
  });

  it("logs a mirror failure and continues without rejecting the request callback", async () => {
    const { mirrorEvents } = await import("./posthog");
    const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    posthogClient.captureImmediate
      .mockRejectedValueOnce(new Error("temporary transport failure"))
      .mockResolvedValueOnce(undefined);

    await expect(mirrorEvents([event, event])).resolves.toBeUndefined();

    expect(posthogClient.captureImmediate).toHaveBeenCalledTimes(2);
    expect(logError).toHaveBeenCalledWith(
      "[posthog] Failed to mirror research event",
      event.name,
    );
  });

  it("does not initialize or throw when configuration is absent", async () => {
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN", "");
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "");
    const logWarning = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { mirrorEvents } = await import("./posthog");

    await expect(mirrorEvents([event])).resolves.toBeUndefined();

    expect(logWarning).toHaveBeenCalled();
    expect(posthogClient.captureImmediate).not.toHaveBeenCalled();
  });
});