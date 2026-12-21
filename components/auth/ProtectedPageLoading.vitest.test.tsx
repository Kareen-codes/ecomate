import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";

describe("protected page loading states", () => {
  it("renders the USER shell skeleton rather than a centered text-only fallback", () => {
    const markup = renderToStaticMarkup(createElement(ProtectedPageLoading));

    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('data-slot="skeleton"');
    expect(markup).toContain("lg:fixed");
    expect(markup).toContain("lg:hidden");
    expect(markup).toContain('aria-label="Loading page"');
  });

  it("renders the onboarding card and progress skeleton", () => {
    const markup = renderToStaticMarkup(
      createElement(ProtectedPageLoading, { kind: "onboarding" }),
    );

    expect(markup).toContain("EcoMate");
    expect(markup).toContain("max-w-[640px]");
    expect(markup).toContain("rounded-xl border border-border bg-card");
    expect(markup).toContain("Preparing your onboarding steps");
  });

  it("renders admin page-content placeholders without nesting a second shell", () => {
    const markup = renderToStaticMarkup(
      createElement(ProtectedPageLoading, { kind: "admin-content" }),
    );

    expect(markup).toContain("Checking your administrator access");
    expect(markup).toContain('data-slot="skeleton"');
    expect(markup).not.toContain("lg:fixed");
  });
});