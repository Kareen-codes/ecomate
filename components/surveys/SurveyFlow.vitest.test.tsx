import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  ATTITUDE_QUESTIONS,
  KNOWLEDGE_QUESTIONS,
} from "@/shared/content/surveys";
import { AttitudeQuestionGroups, KnowledgeQuestionGroups } from "./SurveyQuestions";
import { SurveyFlow } from "./SurveyFlow";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("@/hooks/useSurveyActions", () => ({
  useSurveyActions: () => ({ isSaving: false, submitSurvey: vi.fn() }),
}));

describe("survey UI", () => {
  it("renders the in-shell first survey stage and complete attitude groups", () => {
    const markup = renderToStaticMarkup(createElement(SurveyFlow, { phase: "END" }));

    expect(markup).toContain("Step 1 of 2");
    expect(markup).toContain("Your views");
    expect(markup).toContain("bg-onboarding-canvas");
    expect(markup).toContain("bg-onboarding-surface");
    expect(markup).toContain("bg-onboarding-action");
    expect(markup).toContain("max-w-[840px]");
    expect(markup).toContain("lg:grid-cols-5");
    expect(markup).toContain("disabled:bg-onboarding-disabled");
    expect(markup).not.toContain("min-h-[100dvh]");

    for (const question of ATTITUDE_QUESTIONS) {
      expect(markup).toContain(question.label);
    }
  });

  it("renders knowledge questions and response options from shared survey content", () => {
    const markup = renderToStaticMarkup(
      createElement(KnowledgeQuestionGroups, {
        answers: {},
        onAnswer: vi.fn(),
      }),
    );

    for (const question of KNOWLEDGE_QUESTIONS) {
      expect(markup).toContain(question.prompt);

      for (const option of question.options) {
        expect(markup).toContain(option.label);
      }
    }
  });

  it("renders the attitude question groups from shared survey content", () => {
    const markup = renderToStaticMarkup(
      createElement(AttitudeQuestionGroups, {
        answers: {},
        onAnswer: vi.fn(),
      }),
    );

    for (const question of ATTITUDE_QUESTIONS) {
      expect(markup).toContain(question.label);
    }

    expect(markup).toContain("border-onboarding-option-border");
    expect(markup).toContain("has-[:checked]:border-onboarding-action");
  });
});