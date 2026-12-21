import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONSENT_VERSION } from "@/shared/content/consent";
import {
  ATTITUDE_QUESTIONS,
  ATTITUDE_SCALE,
  KNOWLEDGE_QUESTIONS,
  REWARD_PREFERENCES,
} from "@/shared/content/surveys";
import {
  acceptConsentSchema,
  baselineSurveySchema,
  completeOnboardingSchema,
} from "./onboarding";

const attitudeAnswers = Object.fromEntries(
  ATTITUDE_QUESTIONS.map(({ id }) => [id, ATTITUDE_SCALE.at(-1)!.value]),
);
const knowledgeAnswers = Object.fromEntries(
  KNOWLEDGE_QUESTIONS.map(({ id, options }) => [id, options[0].value]),
);

describe("onboarding validation", () => {
  it("accepts only affirmative consent for the current text version", () => {
    assert.equal(
      acceptConsentSchema.safeParse({ accepted: true, consentVersion: CONSENT_VERSION }).success,
      true,
    );
    assert.equal(
      acceptConsentSchema.safeParse({ accepted: false, consentVersion: CONSENT_VERSION }).success,
      false,
    );
  });

  it("requires every survey answer and rejects out-of-range attitudes", () => {
    assert.equal(baselineSurveySchema.safeParse({ attitudes: {}, knowledge: {} }).success, false);

    const incompleteAttitudes = { ...attitudeAnswers };
    delete incompleteAttitudes[ATTITUDE_QUESTIONS[0].id];
    assert.equal(
      baselineSurveySchema.safeParse({ attitudes: incompleteAttitudes, knowledge: knowledgeAnswers })
        .success,
      false,
    );

    const incompleteKnowledge = { ...knowledgeAnswers };
    delete incompleteKnowledge[KNOWLEDGE_QUESTIONS[0].id];
    assert.equal(
      baselineSurveySchema.safeParse({
        attitudes: attitudeAnswers,
        knowledge: incompleteKnowledge,
      }).success,
      false,
    );

    const outOfRangeAttitudes = {
      ...attitudeAnswers,
      [ATTITUDE_QUESTIONS[0].id]: ATTITUDE_SCALE.length + 1,
    };
    assert.equal(
      baselineSurveySchema.safeParse({
        attitudes: outOfRangeAttitudes,
        knowledge: knowledgeAnswers,
      }).success,
      false,
    );
  });

  it("accepts each knowledge value defined by its question and rejects extra keys", () => {
    for (const question of KNOWLEDGE_QUESTIONS) {
      for (const option of question.options) {
        assert.equal(
          baselineSurveySchema.safeParse({
            attitudes: attitudeAnswers,
            knowledge: { ...knowledgeAnswers, [question.id]: option.value },
          }).success,
          true,
        );
      }
    }

    const extraKey = String(Symbol());
    assert.equal(
      baselineSurveySchema.safeParse({
        attitudes: { ...attitudeAnswers, [extraKey]: 4 },
        knowledge: knowledgeAnswers,
      }).success,
      false,
    );
    assert.equal(
      baselineSurveySchema.safeParse({
        attitudes: attitudeAnswers,
        knowledge: { ...knowledgeAnswers, [extraKey]: KNOWLEDGE_QUESTIONS[0].options[0].value },
      }).success,
      false,
    );

    assert.equal(
      baselineSurveySchema.safeParse({
        attitudes: attitudeAnswers,
        knowledge: {
          ...knowledgeAnswers,
          [KNOWLEDGE_QUESTIONS[0].id]: String(Symbol()),
        },
      }).success,
      false,
    );
  });

  it("accepts a complete baseline response and optional reward preferences", () => {
    assert.equal(
      completeOnboardingSchema.safeParse({
        survey: {
          attitudes: attitudeAnswers,
          knowledge: knowledgeAnswers,
        },
        rewardPreferences: [REWARD_PREFERENCES[0].value, REWARD_PREFERENCES[1].value],
      }).success,
      true,
    );
  });

  it("rejects duplicate reward preferences", () => {
    assert.equal(
      completeOnboardingSchema.safeParse({
        survey: {
          attitudes: attitudeAnswers,
          knowledge: knowledgeAnswers,
        },
        rewardPreferences: [REWARD_PREFERENCES[0].value, REWARD_PREFERENCES[0].value],
      }).success,
      false,
    );
  });
});