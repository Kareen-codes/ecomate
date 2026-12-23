"use client";

import type { JSX } from "react";
import {
  ATTITUDE_QUESTIONS,
  ATTITUDE_SCALE,
  KNOWLEDGE_QUESTIONS,
} from "@/shared/content/surveys";
import type { BaselineSurveyAnswers } from "@/shared/schemas/onboarding";

type AttitudeQuestionGroupsProps = Readonly<{
  answers: Partial<BaselineSurveyAnswers["attitudes"]>;
  onAnswer: (questionId: string, value: number) => void;
}>;

type KnowledgeQuestionGroupsProps = Readonly<{
  answers: Partial<BaselineSurveyAnswers["knowledge"]>;
  onAnswer: (questionId: string, value: string) => void;
}>;

export function AttitudeQuestionGroups({
  answers,
  onAnswer,
}: AttitudeQuestionGroupsProps): JSX.Element {
  return (
    <div className="space-y-6">
      {ATTITUDE_QUESTIONS.map((question) => (
        <fieldset className="space-y-3" key={question.id}>
          <legend className="text-body font-semibold text-onboarding-ink">{question.label}</legend>
          <div className="grid max-w-[760px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {ATTITUDE_SCALE.map((option) => {
              const id = `${question.id}-${option.value}`;

              return (
                <label
                  className="flex min-h-16 cursor-pointer items-center gap-2 rounded-lg border border-onboarding-option-border bg-onboarding-surface px-3 py-3 text-body text-onboarding-ink transition-colors hover:border-onboarding-action/50 hover:bg-onboarding-canvas has-[:checked]:border-onboarding-action has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-onboarding-action sm:justify-center"
                  htmlFor={id}
                  key={id}
                >
                  <input
                    checked={answers[question.id] === option.value}
                    className="size-4 shrink-0 accent-onboarding-action"
                    id={id}
                    name={question.id}
                    onChange={() => onAnswer(question.id, option.value)}
                    type="radio"
                    value={option.value}
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export function KnowledgeQuestionGroups({
  answers,
  onAnswer,
}: KnowledgeQuestionGroupsProps): JSX.Element {
  return (
    <div className="space-y-6">
      {KNOWLEDGE_QUESTIONS.map((question) => (
        <fieldset className="space-y-3" key={question.id}>
          <legend className="text-body font-semibold text-onboarding-ink">{question.prompt}</legend>
          <div className="grid max-w-[760px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {question.options.map((option) => {
              const id = `${question.id}-${option.value}`;

              return (
                <label
                  className="flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border border-onboarding-option-border bg-onboarding-surface px-3 py-3 text-body text-onboarding-ink transition-colors hover:border-onboarding-action/50 hover:bg-onboarding-canvas has-[:checked]:border-onboarding-action has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-onboarding-action"
                  htmlFor={id}
                  key={id}
                >
                  <input
                    checked={answers[question.id] === option.value}
                    className="size-4 shrink-0 accent-onboarding-action"
                    id={id}
                    name={question.id}
                    onChange={() => onAnswer(question.id, option.value)}
                    type="radio"
                    value={option.value}
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}