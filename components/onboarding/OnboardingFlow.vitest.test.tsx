import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getVisibleOnboardingStages, OnboardingFlow } from "./OnboardingFlow";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("@/hooks/useOnboardingActions", () => ({
  useOnboardingActions: () => ({
    isSaving: false,
    acceptConsent: vi.fn(),
    completeOnboarding: vi.fn(),
  }),
}));

describe("onboarding UI", () => {
  it("counts only consent and preference stages that are visible", () => {
    expect(getVisibleOnboardingStages(false, false)).toEqual([
      "consent",
      "attitude",
      "knowledge",
    ]);
    expect(getVisibleOnboardingStages(true, true)).toEqual([
      "attitude",
      "knowledge",
      "preferences",
    ]);
  });

  it("renders the logo-only onboarding layout with dynamic progress", () => {
    const markup = renderToStaticMarkup(
      createElement(OnboardingFlow, {
        initialCapabilities: [],
        initialHasConsent: true,
      }),
    );

    expect(markup).toContain("EcoMate");
    expect(markup).not.toContain("<nav");
    expect(markup).toContain("Step 1 of 2");
    expect(markup).toContain('aria-valuemax="2"');
    expect(markup).toContain("Your views");
    expect(markup).toContain("bg-onboarding-canvas");
    expect(markup).toContain("bg-onboarding-surface");
    expect(markup).toContain("border-onboarding-panel-border");
    expect(markup).toContain("max-w-[1060px]");
    expect(markup).toContain("lg:grid-cols-5");
    expect(markup).toContain("has-[:checked]:border-onboarding-action");
    expect(markup).toContain("disabled:bg-onboarding-disabled");
  });

  it("includes consent and capability-gated preferences in the visible step count", () => {
    const markup = renderToStaticMarkup(
      createElement(OnboardingFlow, {
        initialCapabilities: ["personalisation"],
        initialHasConsent: false,
      }),
    );

    expect(markup).toContain("Step 1 of 4");
    expect(markup).toContain('aria-valuemax="4"');
    expect(markup).toContain("Study consent");
  });
});