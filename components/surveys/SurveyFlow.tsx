"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type JSX } from "react";
import { Button } from "@/components/ui/button";
import { useSurveyActions } from "@/hooks/useSurveyActions";
import {
  attitudeAnswersSchema,
  baselineSurveySchema,
  knowledgeAnswersSchema,
  type BaselineSurveyAnswers,
} from "@/shared/schemas/onboarding";
import {
  surveySubmissionSchema,
  type SurveySubmissionPhase,
} from "@/shared/schemas/surveys";
import {
  AttitudeQuestionGroups,
  KnowledgeQuestionGroups,
} from "./SurveyQuestions";

type SurveyFlowProps = Readonly<{
  phase: SurveySubmissionPhase;
}>;

type SurveyStage = "attitude" | "knowledge";
type Attitudes = Partial<BaselineSurveyAnswers["attitudes"]>;
type Knowledge = Partial<BaselineSurveyAnswers["knowledge"]>;

const STAGE_LABELS: Record<SurveyStage, string> = {
  attitude: "Your views",
  knowledge: "Your knowledge",
};

export function SurveyFlow({ phase }: SurveyFlowProps): JSX.Element {
  const router = useRouter();
  const { isSaving, submitSurvey } = useSurveyActions();
  const [stage, setStage] = useState<SurveyStage>("attitude");
  const [attitudes, setAttitudes] = useState<Attitudes>({});
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [error, setError] = useState<string | null>(null);
  const stepNumber = stage === "attitude" ? 1 : 2;

  async function finishSurvey(): Promise<void> {
    const parsedAnswers = baselineSurveySchema.safeParse({ attitudes, knowledge });

    if (!parsedAnswers.success) {
      setError("Please answer every question before finishing.");
      return;
    }

    const parsedSubmission = surveySubmissionSchema.safeParse({
      phase,
      answers: parsedAnswers.data,
    });

    if (!parsedSubmission.success) {
      setError("Please check your answers and try again.");
      return;
    }

    setError(null);

    try {
      await submitSurvey(parsedSubmission.data);
      router.replace("/home");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save your answers. Please try again.",
      );
    }
  }

  async function continueStep(): Promise<void> {
    setError(null);

    if (stage === "attitude") {
      if (!attitudeAnswersSchema.safeParse(attitudes).success) {
        setError("Please answer each statement before continuing.");
        return;
      }

      setStage("knowledge");
      return;
    }

    if (!knowledgeAnswersSchema.safeParse(knowledge).success) {
      setError("Please answer each question before finishing.");
      return;
    }

    await finishSurvey();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void continueStep();
  }

  return (
    <section className="mx-auto w-full max-w-[640px] space-y-6">
      <header className="space-y-3">
        <h1 className="text-h2 font-semibold text-foreground">A short survey</h1>
        <p className="text-body text-muted-foreground">
          Complete these sections to return to your Home page.
        </p>
      </header>

      <section
        aria-label={`Step ${stepNumber} of 2: ${STAGE_LABELS[stage]}`}
        className="space-y-2"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-body font-semibold text-foreground">Step {stepNumber} of 2</p>
          <p className="text-caption font-medium text-muted-foreground">{STAGE_LABELS[stage]}</p>
        </div>
        <div
          aria-label="Survey progress"
          aria-valuemax={2}
          aria-valuemin={1}
          aria-valuenow={stepNumber}
          className="flex gap-2"
          role="progressbar"
        >
          {[1, 2].map((step) => (
            <span
              aria-hidden="true"
              className={`h-1 flex-1 rounded-full ${step <= stepNumber ? "bg-primary" : "bg-muted"}`}
              key={step}
            />
          ))}
        </div>
      </section>

      <form
        aria-label="Survey questions"
        className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
        onSubmit={handleSubmit}
      >
        {stage === "attitude" ? (
          <div className="space-y-6">
            <h2 className="text-h2 font-semibold text-foreground">Your views</h2>
            <p className="text-caption text-muted-foreground">
              Placeholder survey questions — replace them with the approved questionnaire before the study.
            </p>
            <AttitudeQuestionGroups
              answers={attitudes}
              onAnswer={(questionId, value) =>
                setAttitudes((current) => ({ ...current, [questionId]: value }))
              }
            />
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-h2 font-semibold text-foreground">Your knowledge</h2>
            <p className="text-caption text-muted-foreground">
              Placeholder survey questions — replace them with the approved questionnaire before the study.
            </p>
            <KnowledgeQuestionGroups
              answers={knowledge}
              onAnswer={(questionId, value) =>
                setKnowledge((current) => ({ ...current, [questionId]: value }))
              }
            />
          </div>
        )}

        {error ? (
          <p className="text-caption font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {stage === "knowledge" ? (
            <Button
              className="w-full sm:w-auto"
              disabled={isSaving}
              onClick={() => {
                setError(null);
                setStage("attitude");
              }}
              size="lg"
              type="button"
              variant="ghost"
            >
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button className="w-full sm:w-auto" disabled={isSaving} size="lg" type="submit">
            {isSaving ? "Saving…" : stage === "knowledge" ? "Finish" : "Next"}
          </Button>
        </div>

        {isSaving ? (
          <p className="text-caption text-muted-foreground" role="status">
            Saving your answers…
          </p>
        ) : null}
      </form>
    </section>
  );
}