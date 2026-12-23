"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type JSX } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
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

const STAGE_DESCRIPTIONS: Record<SurveyStage, string> = {
  attitude: "Placeholder questions. Select one answer for each statement.",
  knowledge: "Placeholder questions. Choose one answer for each question.",
};

export function SurveyFlow({ phase }: SurveyFlowProps): JSX.Element {
  const router = useRouter();
  const { isSaving, submitSurvey } = useSurveyActions();
  const [stage, setStage] = useState<SurveyStage>("attitude");
  const [attitudes, setAttitudes] = useState<Attitudes>({});
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [error, setError] = useState<string | null>(null);
  const stepNumber = stage === "attitude" ? 1 : 2;
  const showBackButton = stage === "knowledge";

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
    <section className="mx-auto w-full max-w-[840px] space-y-6">
      <div aria-label={`Step ${stepNumber} of 2: ${STAGE_LABELS[stage]}`} className="space-y-2">
        <div
          aria-label="Survey progress"
          aria-valuemax={2}
          aria-valuemin={1}
          aria-valuenow={stepNumber}
          className="flex justify-start gap-1.5"
          role="progressbar"
        >
          {[1, 2].map((step) => (
            <span
              aria-hidden="true"
              className={`rounded-full transition-colors ${step === stepNumber ? "h-2 w-6 bg-onboarding-progress" : "size-2 bg-onboarding-progress-track"}`}
              key={step}
            />
          ))}
        </div>
      </div>

      <form
        aria-label="Survey questions"
        className="space-y-6 rounded-2xl border border-onboarding-panel-border bg-onboarding-surface p-5 shadow-sm sm:p-8"
        onSubmit={handleSubmit}
      >
        <header className="grid grid-cols-[32px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-5">
          {showBackButton ? (
            <Button
              aria-label="Go to previous step"
              className="size-8 text-onboarding-ink hover:bg-onboarding-canvas sm:size-10"
              disabled={isSaving}
              onClick={() => {
                setError(null);
                setStage("attitude");
              }}
              size="icon"
              type="button"
              variant="ghost"
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
          ) : (
            <span aria-hidden="true" className="size-8 sm:size-10" />
          )}
          <div className="space-y-6 sm:space-y-8">
            <h1 className="text-display font-semibold text-onboarding-ink">
              {STAGE_LABELS[stage]}
            </h1>
            <p className="text-body text-onboarding-muted">{STAGE_DESCRIPTIONS[stage]}</p>
          </div>
        </header>

        {stage === "attitude" ? (
          <AttitudeQuestionGroups
            answers={attitudes}
            onAnswer={(questionId, value) =>
              setAttitudes((current) => ({ ...current, [questionId]: value }))
            }
          />
        ) : (
          <KnowledgeQuestionGroups
            answers={knowledge}
            onAnswer={(questionId, value) =>
              setKnowledge((current) => ({ ...current, [questionId]: value }))
            }
          />
        )}

        {error ? (
          <p className="text-caption font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex justify-end">
          <Button
            className="w-full sm:w-auto"
            disabled={isSaving}
            size="lg"
            type="submit"
            variant="onboarding"
          >
            {isSaving ? "Saving…" : stage === "knowledge" ? "Finish" : "Next"}
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>

        {isSaving ? (
          <p className="text-caption text-onboarding-muted" role="status">
            Saving your answers…
          </p>
        ) : null}
      </form>
    </section>
  );
}