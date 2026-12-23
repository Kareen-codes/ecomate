"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type JSX } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { BrandMark } from "@/components/landing/BrandMark";
import { Button } from "@/components/ui/button";
import { useOnboardingActions } from "@/hooks/useOnboardingActions";
import { REWARD_PREFERENCES } from "@/shared/content/surveys";
import { CONSENT_TEXT, CONSENT_VERSION } from "@/shared/content/consent";
import {
  AttitudeQuestionGroups,
  KnowledgeQuestionGroups,
} from "@/components/surveys/SurveyQuestions";
import {
  acceptConsentSchema,
  attitudeAnswersSchema,
  baselineSurveySchema,
  completeOnboardingSchema,
  knowledgeAnswersSchema,
  type BaselineSurveyAnswers,
} from "@/shared/schemas/onboarding";

type Props = Readonly<{
  initialCapabilities: readonly string[];
  initialHasConsent: boolean;
}>;

type Stage = "consent" | "attitude" | "knowledge" | "preferences";
type Attitudes = Partial<BaselineSurveyAnswers["attitudes"]>;
type Knowledge = Partial<BaselineSurveyAnswers["knowledge"]>;
type RewardPreference = (typeof REWARD_PREFERENCES)[number]["value"];

const STAGE_LABELS: Record<Stage, string> = {
  consent: "Study consent",
  attitude: "Your views",
  knowledge: "Your knowledge",
  preferences: "Reward preferences",
};

const STAGE_DESCRIPTIONS: Record<Stage, string> = {
  consent: "Review the information below and agree to continue.",
  attitude: "Placeholder questions. Select one answer for each statement.",
  knowledge: "Placeholder questions. Choose one answer for each question.",
  preferences: "Choose the types of demonstrations you would like to see.",
};

export function getVisibleOnboardingStages(
  hasConsent: boolean,
  canPersonalise: boolean,
): Stage[] {
  return [
    ...(hasConsent ? [] : ["consent" as const]),
    "attitude",
    "knowledge",
    ...(canPersonalise ? ["preferences" as const] : []),
  ];
}

export function OnboardingFlow({
  initialCapabilities,
  initialHasConsent,
}: Props): JSX.Element {
  const router = useRouter();
  const {
    isSaving,
    acceptConsent: saveConsentRequest,
    completeOnboarding: completeOnboardingRequest,
  } = useOnboardingActions();
  const [stage, setStage] = useState<Stage>(initialHasConsent ? "attitude" : "consent");
  const [hasConsent, setHasConsent] = useState(initialHasConsent);
  const [canPersonalise, setCanPersonalise] = useState(
    initialCapabilities.includes("personalisation"),
  );
  const [accepted, setAccepted] = useState(false);
  const [attitudes, setAttitudes] = useState<Attitudes>({});
  const [knowledge, setKnowledge] = useState<Knowledge>({});
  const [rewardPreferences, setRewardPreferences] = useState<RewardPreference[]>([]);
  const [error, setError] = useState<string | null>(null);

  const stages = getVisibleOnboardingStages(hasConsent, canPersonalise);
  const stepNumber = stages.indexOf(stage) + 1;
  const showBackButton = stepNumber > 1 && !(stage === "attitude" && hasConsent);

  async function saveConsent(): Promise<void> {
    const parsed = acceptConsentSchema.safeParse({
      accepted,
      consentVersion: CONSENT_VERSION,
    });

    if (!parsed.success) {
      setError("Please agree to the consent text before continuing.");
      return;
    }

    setError(null);

    try {
      const result = await saveConsentRequest(parsed.data);
      setHasConsent(true);
      setCanPersonalise(result.capabilities.includes("personalisation"));
      setStage("attitude");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save consent. Please try again.",
      );
    }
  }

  async function finishOnboarding(): Promise<void> {
    const parsedSurvey = baselineSurveySchema.safeParse({ attitudes, knowledge });

    if (!parsedSurvey.success) {
      setError("Please answer every question before continuing.");
      return;
    }

    const parsedInput = completeOnboardingSchema.safeParse({
      survey: parsedSurvey.data,
      ...(canPersonalise ? { rewardPreferences } : {}),
    });

    if (!parsedInput.success) {
      setError(
        canPersonalise
          ? "Choose at least one reward preference before finishing."
          : "Please check your answers and try again.",
      );
      return;
    }

    setError(null);

    try {
      await completeOnboardingRequest(parsedInput.data);
      router.replace("/home");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to complete onboarding. Please try again.",
      );
    }
  }

  async function continueStep(): Promise<void> {
    setError(null);

    if (stage === "consent") {
      await saveConsent();
      return;
    }

    if (stage === "attitude") {
      if (!attitudeAnswersSchema.safeParse(attitudes).success) {
        setError("Please answer each statement before continuing.");
        return;
      }

      setStage("knowledge");
      return;
    }

    if (stage === "knowledge") {
      if (!knowledgeAnswersSchema.safeParse(knowledge).success) {
        setError("Please answer each question before continuing.");
        return;
      }

      if (canPersonalise) {
        setStage("preferences");
      } else {
        await finishOnboarding();
      }
      return;
    }

    await finishOnboarding();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void continueStep();
  }

  function goBack(): void {
    const previousStage = stages[stepNumber - 2];

    if (previousStage) {
      setError(null);
      setStage(previousStage);
    }
  }

  function toggleRewardPreference(preference: RewardPreference): void {
    setRewardPreferences((current) =>
      current.includes(preference)
        ? current.filter((value) => value !== preference)
        : [...current, preference],
    );
  }

  return (
    <main className="flex min-h-[100dvh] w-full flex-col bg-onboarding-canvas px-3 pt-3 sm:pt-4">
      <header className="mx-auto flex w-full max-w-[1230px] items-center py-1">
        <BrandMark />
      </header>
      <section className="mt-1 flex w-full flex-1 flex-col rounded-2xl border border-onboarding-panel-border bg-onboarding-surface shadow-sm">
        <section
          aria-label={`Step ${stepNumber} of ${stages.length}: ${STAGE_LABELS[stage]}`}
          className="mx-auto w-full max-w-[840px] px-5 pb-8 pt-5 sm:px-0 sm:pb-8 sm:pt-10"
        >
          <div
            aria-label="Onboarding progress"
            aria-valuemax={stages.length}
            aria-valuemin={1}
            aria-valuenow={stepNumber}
            className="flex justify-start gap-1.5"
            role="progressbar"
          >
            {stages.map((step, index) => (
              <span
                aria-hidden="true"
                className={`rounded-full transition-colors ${index + 1 === stepNumber ? "h-2 w-6 bg-onboarding-progress" : "size-2 bg-onboarding-progress-track"}`}
                key={step}
              />
            ))}
          </div>
        </section>

        <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="mx-auto w-full max-w-[1060px] px-5 py-6 sm:px-0 sm:py-6">
            <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-5 lg:gap-16">
              {showBackButton ? (
                <Button
                  aria-label="Go to previous step"
                  className="size-8 text-onboarding-ink hover:bg-onboarding-canvas sm:size-10"
                  disabled={isSaving}
                  onClick={goBack}
                  size="icon"
                  type="button"
                  variant="ghost"
                >
                  <ArrowLeft aria-hidden="true" />
                </Button>
              ) : (
                <span aria-hidden="true" />
              )}
              <div className="w-full max-w-[840px] space-y-4">
                <header className="space-y-6 sm:space-y-8">
                  <h1 className="text-display font-semibold text-onboarding-ink">
                    {STAGE_LABELS[stage]}
                  </h1>
                  <p className="text-body text-onboarding-muted">{STAGE_DESCRIPTIONS[stage]}</p>
                </header>
                {stage === "consent" && (
                  <div className="space-y-4">
                    <div className="max-h-64 max-w-[760px] space-y-4 overflow-y-auto rounded-lg border border-onboarding-option-border bg-onboarding-canvas p-4">
                      {CONSENT_TEXT.split("\n\n").map((paragraph) => (
                        <p className="text-body text-onboarding-ink" key={paragraph}>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                    <label className="flex min-h-11 items-center gap-3 text-body text-onboarding-ink">
                      <input
                        checked={accepted}
                        className="size-5 accent-onboarding-action"
                        onChange={(event) => setAccepted(event.target.checked)}
                        required
                        type="checkbox"
                      />
                      <span>I agree</span>
                    </label>
                  </div>
                )}

                {stage === "attitude" && (
                  <div>
                    <AttitudeQuestionGroups
                      answers={attitudes}
                      onAnswer={(questionId, value) =>
                        setAttitudes((current) => ({ ...current, [questionId]: value }))
                      }
                    />
                  </div>
                )}

                {stage === "knowledge" && (
                  <div>
                    <KnowledgeQuestionGroups
                      answers={knowledge}
                      onAnswer={(questionId, value) =>
                        setKnowledge((current) => ({ ...current, [questionId]: value }))
                      }
                    />
                  </div>
                )}

                {stage === "preferences" && (
                  <div className="space-y-4">
                    <p className="text-body text-onboarding-muted">
                      Choose at least one. All rewards are demonstrations with no real-world value.
                    </p>
                    <div className="grid max-w-[760px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {REWARD_PREFERENCES.map((preference) => (
                        <label
                          className="flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border border-onboarding-option-border bg-onboarding-surface px-4 py-3 text-body text-onboarding-ink transition-colors hover:border-onboarding-action/50 hover:bg-onboarding-canvas has-[:checked]:border-onboarding-action has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-onboarding-action"
                          key={preference.value}
                        >
                          <input
                            checked={rewardPreferences.includes(preference.value)}
                            className="size-5 shrink-0 accent-onboarding-action"
                            onChange={() => toggleRewardPreference(preference.value)}
                            type="checkbox"
                            value={preference.value}
                          />
                          <span>{preference.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-caption font-medium text-danger" role="alert">
                    {error}
                  </p>
                )}
                {hasConsent && (
                  <p className="text-caption text-onboarding-muted">
                    Your consent is saved. You can return to finish these steps.
                  </p>
                )}
              </div>
            </div>
          </div>
          <footer className="sticky bottom-0 mt-auto bg-onboarding-surface px-5 py-4 sm:px-8">
            <div className="mx-auto flex w-full max-w-[1120px] justify-end">
              <Button
                className="w-full sm:w-auto"
                disabled={isSaving || (stage === "preferences" && rewardPreferences.length === 0)}
                size="lg"
                type="submit"
                variant="onboarding"
              >
                {isSaving
                  ? "Saving…"
                  : stage === "preferences" || (stage === "knowledge" && !canPersonalise)
                    ? "Finish"
                    : stage === "attitude" || stage === "knowledge"
                      ? "Next"
                      : "Continue"}
                  <ChevronRight aria-hidden="true" />
                </Button>
            </div>
            {isSaving && (
              <p className="mx-auto mt-2 w-full max-w-[1120px] text-caption text-onboarding-muted" role="status">
                Saving your progress…
              </p>
            )}
          </footer>
        </form>
      </section>
      </main>
    );
  }