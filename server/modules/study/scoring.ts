import "server-only";
import { ATTITUDE_QUESTIONS, KNOWLEDGE_QUESTIONS } from "@/shared/content/surveys";
import type { BaselineSurveyAnswers } from "@/shared/schemas/onboarding";
import { KNOWLEDGE_ANSWER_KEY } from "./answer-key";

export function scoreBaseline(
  answers: BaselineSurveyAnswers,
): { attitudeScore: number; knowledgeScore: number } {
  const attitudeScore =
    ATTITUDE_QUESTIONS.reduce((total, { id }) => total + answers.attitudes[id], 0) /
    ATTITUDE_QUESTIONS.length;

  const knowledgeScore = KNOWLEDGE_QUESTIONS.reduce(
    (score, { id }) => score + Number(answers.knowledge[id] === KNOWLEDGE_ANSWER_KEY[id]),
    0,
  );

  return { attitudeScore, knowledgeScore };
}