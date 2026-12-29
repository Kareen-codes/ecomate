import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnlineStatusSnapshot, subscribeToOnlineStatus } from "./useOnlineStatus";

describe("online status subscription", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the browser connection state and subscribes to both transitions", () => {
    const listeners = new Map<string, EventListener>();
    const browserWindow = {
      navigator: { onLine: false },
      addEventListener: vi.fn((event: string, listener: EventListener) => {
        listeners.set(event, listener);
      }),
      removeEventListener: vi.fn((event: string) => {
        listeners.delete(event);
      }),
    } as unknown as Window;
    vi.stubGlobal("window", browserWindow);

    const listener = vi.fn();
    const unsubscribe = subscribeToOnlineStatus(listener);

    expect(getOnlineStatusSnapshot()).toBe(false);
    listeners.get("offline")?.(new Event("offline"));
    listeners.get("online")?.(new Event("online"));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    expect(listeners.size).toBe(0);
  });
});