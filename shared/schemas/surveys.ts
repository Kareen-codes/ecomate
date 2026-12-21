import { z } from "zod";
import { baselineSurveySchema } from "./onboarding";

export const surveySubmissionPhaseSchema = z.enum(["END", "FOLLOW_UP"]);

export const surveySubmissionSchema = z
  .object({
    phase: surveySubmissionPhaseSchema,
    answers: baselineSurveySchema,
  })
  .strict();

export type SurveySubmissionInput = z.infer<typeof surveySubmissionSchema>;
export type SurveySubmissionPhase = z.infer<typeof surveySubmissionPhaseSchema>;