"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type JSX } from "react";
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
  consent: "Consent",
  attitude: "Your views",
  knowledge: "Your knowledge",
  preferences: "Reward preferences",
};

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

  const stages: Stage[] = [
    ...(initialHasConsent ? [] : ["consent" as const]),
    "attitude",
    "knowledge",
    ...(canPersonalise ? ["preferences" as const] : []),
  ];
  const stepNumber = stages.indexOf(stage) + 1;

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
    <main className="w-full flex-1 px-4 py-6 md:py-8">
      <div className="mx-auto w-full max-w-[640px] space-y-6">
        <header className="space-y-3">
          <p className="text-body font-semibold text-primary">EcoMate</p>
          <h1 className="text-h2 font-semibold text-foreground">Onboarding New Member!</h1>
          <p className="text-body text-muted-foreground">
            Complete these steps to continue to your Home page.
          </p>
        </header>

        <section
          aria-label={`Step ${stepNumber} of ${stages.length}: ${STAGE_LABELS[stage]}`}
          className="space-y-2"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-body font-semibold text-foreground">
              Step {stepNumber} of {stages.length}
            </p>
            <p className="text-caption font-medium text-muted-foreground">
              {STAGE_LABELS[stage]}
            </p>
          </div>
          <div
            aria-label="Onboarding progress"
            aria-valuemax={stages.length}
            aria-valuemin={1}
            aria-valuenow={stepNumber}
            className="flex gap-2"
            role="progressbar"
          >
            {stages.map((step, index) => (
              <span
                aria-hidden="true"
                className={`h-1 flex-1 rounded-full ${index < stepNumber ? "bg-primary" : "bg-muted"}`}
                key={step}
              />
            ))}
          </div>
        </section>

        <form
          className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
          onSubmit={handleSubmit}
        >
          {stage === "consent" && (
            <div className="space-y-4">
              <h2 className="text-h2 font-semibold text-foreground">Study consent</h2>
              <div className="max-h-64 space-y-4 overflow-y-auto rounded-lg bg-muted p-4">
                {CONSENT_TEXT.split("\n\n").map((paragraph) => (
                  <p className="text-body text-foreground" key={paragraph}>
                    {paragraph}
                  </p>
                ))}
              </div>
              <label className="flex min-h-11 items-center gap-3 text-body text-foreground">
                <input
                  checked={accepted}
                  className="size-5 accent-primary"
                  onChange={(event) => setAccepted(event.target.checked)}
                  required
                  type="checkbox"
                />
                <span>I agree</span>
              </label>
            </div>
          )}

          {stage === "attitude" && (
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
          )}

          {stage === "knowledge" && (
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

          {stage === "preferences" && (
            <div className="space-y-4">
              <h2 className="text-h2 font-semibold text-foreground">Reward preferences</h2>
              <p className="text-body text-muted-foreground">
                Choose at least one. All rewards are demonstrations with no real-world value.
              </p>
              <div className="flex flex-wrap gap-2">
                {REWARD_PREFERENCES.map((preference) => (
                  <label
                    className="inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-full border border-input px-4 py-2 text-body text-foreground transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                    key={preference.value}
                  >
                    <input
                      checked={rewardPreferences.includes(preference.value)}
                      className="size-5 accent-primary"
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

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {stepNumber > 1 && !(stage === "attitude" && hasConsent) ? (
              <button
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md px-4 text-body font-semibold text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                disabled={isSaving}
                onClick={goBack}
                type="button"
              >
                Back
              </button>
            ) : (
              <span />
            )}
            <button
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-body font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              disabled={isSaving || (stage === "preferences" && rewardPreferences.length === 0)}
              type="submit"
            >
              {isSaving
                ? "Saving…"
                : stage === "preferences" || (stage === "knowledge" && !canPersonalise)
                  ? "Finish onboarding"
                  : stage === "attitude" || stage === "knowledge"
                    ? "Next"
                    : "Continue"}
            </button>
          </div>
          {isSaving && (
            <p className="text-caption text-muted-foreground" role="status">
              Saving your progress…
            </p>
          )}
        </form>
        {hasConsent && (
          <p className="text-caption text-muted-foreground">
            Your consent is saved. You can return to finish these steps.
          </p>
        )}
      </div>
    </main>
  );
}