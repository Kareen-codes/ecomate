import "server-only";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ATTITUDE_QUESTIONS,
  ATTITUDE_SCALE,
  KNOWLEDGE_QUESTIONS,
  NOT_SURE_VALUE,
} from "@/shared/content/surveys";
import { KNOWLEDGE_ANSWER_KEY } from "./answer-key";
import { scoreBaseline } from "./scoring";

const attitudeAnswers = (): Record<string, number> =>
  Object.fromEntries(
    ATTITUDE_QUESTIONS.map(({ id }, index) => [
      id,
      ATTITUDE_SCALE[index % ATTITUDE_SCALE.length].value,
    ]),
  );

const knowledgeAnswers = (valueForQuestion: (id: string) => string): Record<string, string> =>
  Object.fromEntries(KNOWLEDGE_QUESTIONS.map(({ id }) => [id, valueForQuestion(id)]));

describe("baseline survey scoring", () => {
  it("calculates the attitude mean and gives full knowledge score for the key", () => {
    const attitudes = attitudeAnswers();
    const attitudeValues = Object.values(attitudes);
    const result = scoreBaseline({
      attitudes,
      knowledge: knowledgeAnswers((id) => KNOWLEDGE_ANSWER_KEY[id]),
    });

    assert.deepEqual(result, {
      attitudeScore:
        attitudeValues.reduce((total, value) => total + value, 0) / attitudeValues.length,
      knowledgeScore: KNOWLEDGE_QUESTIONS.length,
    });
  });

  it("gives no knowledge points for not sure answers", () => {
    const result = scoreBaseline({
      attitudes: attitudeAnswers(),
      knowledge: knowledgeAnswers(() => NOT_SURE_VALUE),
    });

    const attitudeValues = Object.values(attitudeAnswers());
    assert.deepEqual(result, {
      attitudeScore:
        attitudeValues.reduce((total, value) => total + value, 0) / attitudeValues.length,
      knowledgeScore: 0,
    });
  });

  it("scores a mixed knowledge set", () => {
    let scoredOne = false;
    const knowledge = knowledgeAnswers((id) => {
      if (!scoredOne && KNOWLEDGE_ANSWER_KEY[id]) {
        scoredOne = true;
        return KNOWLEDGE_ANSWER_KEY[id];
      }

      return NOT_SURE_VALUE;
    });

    assert.equal(scoreBaseline({ attitudes: attitudeAnswers(), knowledge }).knowledgeScore, 1);
  });
});