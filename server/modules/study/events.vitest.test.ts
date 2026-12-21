import { randomUUID } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRequestEvents, withRequestContext } from "@/server/lib/requestContext";
import type { ResearchEventInput } from "@/shared/schemas/events";
import { pseudonym } from "./pseudonym";
import { recordEvent } from "./events";

function makeTransaction() {
  const values = vi.fn(async () => undefined);
  const insert = vi.fn(() => ({ values }));

  return {
    tx: { insert } as unknown as Parameters<typeof recordEvent>[0],
    insert,
    values,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("research event recording", () => {
  it("creates a stable 12-hex HMAC pseudonym", () => {
    vi.stubEnv("PSEUDONYM_SECRET", "test-pseudonym-secret");
    const userId = randomUUID();

    const first = pseudonym(userId);

    expect(first).toMatch(/^[a-f\d]{12}$/);
    expect(pseudonym(userId)).toBe(first);
    expect(pseudonym(randomUUID())).not.toBe(first);
  });

  it("writes the internal user relation and queues only pseudonymized event data", async () => {
    vi.stubEnv("PSEUDONYM_SECRET", "test-pseudonym-secret");
    const user = { id: randomUUID(), role: "USER" as const, arm: "B" as const };
    const event: ResearchEventInput = { name: "session_started", payload: {} };
    const { tx, insert, values } = makeTransaction();
    let queuedEvents: ReturnType<typeof getRequestEvents> = [];

    await withRequestContext(async (context) => {
      await recordEvent(tx, user, "ACTIVE", event);
      queuedEvents = [...context.events];
    });

    expect(insert).toHaveBeenCalledTimes(1);
    expect(values).toHaveBeenCalledWith({
      userId: user.id,
      arm: user.arm,
      phase: "ACTIVE",
      name: "session_started",
      payload: {},
    });
    expect(queuedEvents).toEqual([
      {
        name: "session_started",
        payload: {},
        arm: user.arm,
        phase: "ACTIVE",
        pseudonym: pseudonym(user.id),
      },
    ]);
    expect(queuedEvents[0]).not.toHaveProperty("userId");
  });

  it("skips ADMIN events without inserting or collecting them", async () => {
    const user = { id: randomUUID(), role: "ADMIN" as const, arm: null };
    const event: ResearchEventInput = { name: "session_started", payload: {} };
    const { tx, insert, values } = makeTransaction();

    await withRequestContext(async (context) => {
      await recordEvent(tx, user, "ACTIVE", event);
      expect(context.events).toEqual([]);
    });

    expect(insert).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
  });
});