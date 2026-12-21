import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import NotFound from "@/app/not-found";
import RateLimitedPage from "@/app/rate-limited/page";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");

  return {
    default: ({ href, ...props }: ComponentProps<"a"> & { href: string }) =>
      createElement("a", { href, ...props }),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), replace: vi.fn() }),
}));

describe("recovery pages", () => {
  it("renders a helpful not-found message and navigation actions", () => {
    const markup = renderToStaticMarkup(createElement(NotFound));

    expect(markup).toContain("We couldn’t find this page.");
    expect(markup).toContain("That address may be outdated, or the page may have moved.");
    expect(markup).toContain("Go back");
    expect(markup).toContain("Go to Home");
    expect(markup).toContain("bg-background");
    expect(markup).toContain("bg-info-subtle text-info");
  });

  it("renders the frontend-only rate-limit guidance", () => {
    const markup = renderToStaticMarkup(createElement(RateLimitedPage));

    expect(markup).toContain("Please try again in a little while.");
    expect(markup).toContain("Please pause for a moment, then try again.");
    expect(markup).toContain("Go back");
    expect(markup).toContain("Go to Home");
    expect(markup).toContain("bg-warning-subtle text-warning");
  });
});