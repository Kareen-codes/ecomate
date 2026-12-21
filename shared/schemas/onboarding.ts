import { z } from "zod";
import { CONSENT_VERSION } from "@/shared/content/consent";
import {
  ATTITUDE_QUESTIONS,
  KNOWLEDGE_QUESTIONS,
  REWARD_PREFERENCES,
} from "@/shared/content/surveys";

function getOptionValues<const TOptions extends readonly { value: string }[]>(
  options: TOptions,
): [TOptions[number]["value"], ...TOptions[number]["value"][]] {
  return options.map(({ value }) => value) as [
    TOptions[number]["value"],
    ...TOptions[number]["value"][],
  ];
}

export const attitudeAnswersSchema = z
  .object(
    Object.fromEntries(
      ATTITUDE_QUESTIONS.map(({ id }) => [id, z.number().int().min(1).max(5)]),
    ),
  )
  .strict();

export const knowledgeAnswersSchema = z
  .object(
    Object.fromEntries(
      KNOWLEDGE_QUESTIONS.map(({ id, options }) => [id, z.enum(getOptionValues(options))]),
    ),
  )
  .strict();

export const acceptConsentSchema = z.object({
  accepted: z.literal(true),
  consentVersion: z.literal(CONSENT_VERSION),
});

export const baselineSurveySchema = z.object({
  attitudes: attitudeAnswersSchema,
  knowledge: knowledgeAnswersSchema,
});

export const completeOnboardingSchema = z.object({
  survey: baselineSurveySchema,
  rewardPreferences: z
    .array(z.enum(getOptionValues(REWARD_PREFERENCES)))
    .max(REWARD_PREFERENCES.length)
    .refine((preferences) => new Set(preferences).size === preferences.length)
    .optional(),
});

export type BaselineSurveyAnswers = {
  attitudes: Record<string, number>;
  knowledge: Record<string, string>;
};
export type CompleteOnboardingInput = z.infer<typeof completeOnboardingSchema>;