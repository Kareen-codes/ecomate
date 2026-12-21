"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { meQueryKey } from "@/hooks/me/queryKeys";
import type { SurveySubmissionInput } from "@/shared/schemas/surveys";

const apiEnvelopeSchema = z.object({
  data: z.unknown().optional(),
  error: z.object({ message: z.string().optional() }).optional(),
});

const submissionResultSchema = z.object({ submitted: z.literal(true) });

export function useSurveyActions(): Readonly<{
  isSaving: boolean;
  submitSurvey: (input: SurveySubmissionInput) => Promise<void>;
}> {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (input: SurveySubmissionInput): Promise<void> => {
      let response: Response;

      try {
        response = await fetch("/api/surveys", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
      } catch {
        throw new Error("Unable to reach EcoMate. Check your connection and try again.");
      }

      let responseBody: unknown;

      try {
        responseBody = await response.json();
      } catch {
        throw new Error("EcoMate returned an unexpected response. Please try again.");
      }

      const envelope = apiEnvelopeSchema.safeParse(responseBody);

      if (!envelope.success) {
        throw new Error("EcoMate returned an unexpected response. Please try again.");
      }

      if (!response.ok) {
        throw new Error(envelope.data.error?.message ?? "Something went wrong. Please try again.");
      }

      if (!submissionResultSchema.safeParse(envelope.data.data).success) {
        throw new Error("EcoMate returned an unexpected response. Please try again.");
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });

  return { isSaving: mutation.isPending, submitSurvey: mutation.mutateAsync };
}