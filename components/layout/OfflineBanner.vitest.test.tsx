import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OfflineBanner } from "./OfflineBanner";

vi.mock("@/hooks/useOnlineStatus", () => ({ useOnlineStatus: () => false }));

describe("OfflineBanner", () => {
  it("announces the offline state with actionable guidance", () => {
    const markup = renderToStaticMarkup(createElement(OfflineBanner));

    expect(markup).toContain('role="status"');
    expect(markup).toContain("You’re offline. Reconnect to load pages and save changes.");
  });
});