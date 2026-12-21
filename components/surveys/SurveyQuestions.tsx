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
          <legend className="text-body font-semibold text-foreground">{question.label}</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
            {ATTITUDE_SCALE.map((option) => {
              const id = `${question.id}-${option.value}`;

              return (
                <label
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-body text-foreground transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                  htmlFor={id}
                  key={id}
                >
                  <input
                    checked={answers[question.id] === option.value}
                    className="size-4 accent-primary"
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
          <legend className="text-body font-semibold text-foreground">{question.prompt}</legend>
          <div className="space-y-2">
            {question.options.map((option) => {
              const id = `${question.id}-${option.value}`;

              return (
                <label
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-input px-3 py-2 text-body text-foreground transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                  htmlFor={id}
                  key={id}
                >
                  <input
                    checked={answers[question.id] === option.value}
                    className="size-4 accent-primary"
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