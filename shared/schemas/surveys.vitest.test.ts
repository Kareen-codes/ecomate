import { describe, expect, it } from "vitest";
import { ATTITUDE_QUESTIONS, ATTITUDE_SCALE, KNOWLEDGE_QUESTIONS } from "@/shared/content/surveys";
import { surveySubmissionSchema } from "./surveys";

function makeAnswers() {
  return {
    attitudes: Object.fromEntries(
      ATTITUDE_QUESTIONS.map(({ id }) => [id, ATTITUDE_SCALE[2].value]),
    ),
    knowledge: Object.fromEntries(
      KNOWLEDGE_QUESTIONS.map(({ id, options }) => [id, options.at(-1)?.value]),
    ),
  };
}

describe("survey submission schema", () => {
  it.each(["END", "FOLLOW_UP"] as const)("accepts valid %s answers", (phase) => {
    expect(surveySubmissionSchema.safeParse({ phase, answers: makeAnswers() }).success).toBe(true);
  });

  it("rejects BASELINE, missing answers, and extra question keys", () => {
    const answers = makeAnswers();

    expect(surveySubmissionSchema.safeParse({ phase: "BASELINE", answers }).success).toBe(false);
    expect(surveySubmissionSchema.safeParse({ phase: "END" }).success).toBe(false);
    expect(
      surveySubmissionSchema.safeParse({
        phase: "END",
        answers: {
          ...answers,
          attitudes: { ...answers.attitudes, unexpected: ATTITUDE_SCALE[0].value },
        },
      }).success,
    ).toBe(false);
  });
});