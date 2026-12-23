import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";

describe("protected page loading states", () => {
  it("renders the USER shell skeleton with a centered, text-free initial loader", () => {
    const markup = renderToStaticMarkup(createElement(ProtectedPageLoading));

    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('data-slot="skeleton"');
    expect(markup).toContain("lg:fixed");
    expect(markup).toContain("lg:hidden");
    expect(markup).toContain('aria-label="Loading page"');
    expect(markup).toContain("pointer-events-none absolute inset-0");
    expect(markup).toContain("items-center justify-center");
    expect(markup).toContain("size-12 shrink-0 animate-spin text-primary");
    expect(markup).not.toContain(">Loading page<");
  });

  it("renders the onboarding card and progress skeleton", () => {
    const markup = renderToStaticMarkup(
      createElement(ProtectedPageLoading, { kind: "onboarding" }),
    );

    expect(markup).toContain("EcoMate");
    expect(markup).toContain("max-w-[1120px]");
    expect(markup).toContain("bg-onboarding-canvas");
    expect(markup).toContain("rounded-2xl border border-onboarding-panel-border bg-onboarding-surface");
    expect(markup).toContain('aria-label="Preparing your onboarding steps"');
    expect(markup).toContain(
      "size-12 shrink-0 animate-spin text-primary motion-reduce:animate-none",
    );
    expect(markup).not.toContain(">Preparing your onboarding steps<");
  });

  it("renders admin page-content placeholders without nesting a second shell", () => {
    const markup = renderToStaticMarkup(
      createElement(ProtectedPageLoading, { kind: "admin-content" }),
    );

    expect(markup).toContain('aria-label="Checking your administrator access"');
    expect(markup).not.toContain(">Checking your administrator access<");
    expect(markup).toContain('data-slot="skeleton"');
    expect(markup).not.toContain("lg:fixed");
  });
});