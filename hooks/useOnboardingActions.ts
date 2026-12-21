"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { meQueryKey } from "@/hooks/me/queryKeys";
import {
  acceptConsentSchema,
  completeOnboardingSchema,
} from "@/shared/schemas/onboarding";

const apiEnvelopeSchema = z.object({
  data: z.unknown().optional(),
  error: z.object({ message: z.string().optional() }).optional(),
});

const consentResultSchema = z.object({ capabilities: z.array(z.string()) });
const completionResultSchema = z.object({ onboarded: z.literal(true) });

type ConsentInput = z.infer<typeof acceptConsentSchema>;
type CompletionInput = z.infer<typeof completeOnboardingSchema>;
type ConsentResult = z.infer<typeof consentResultSchema>;
type CompletionResult = z.infer<typeof completionResultSchema>;

type OnboardingActions = Readonly<{
  isSaving: boolean;
  acceptConsent: (input: ConsentInput) => Promise<ConsentResult>;
  completeOnboarding: (input: CompletionInput) => Promise<CompletionResult>;
}>;

async function postJson<TData>(
  endpoint: string,
  body: unknown,
  resultSchema: z.ZodType<TData>,
): Promise<TData> {
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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

  const parsedData = resultSchema.safeParse(envelope.data.data);

  if (!parsedData.success) {
    throw new Error("EcoMate returned an unexpected response. Please try again.");
  }

  return parsedData.data;
}

export function useOnboardingActions(): OnboardingActions {
  const queryClient = useQueryClient();
  const consentMutation = useMutation({
    mutationFn: (input: ConsentInput) =>
      postJson("/api/onboarding/consent", input, consentResultSchema),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });
  const completionMutation = useMutation({
    mutationFn: (input: CompletionInput) =>
      postJson("/api/onboarding/complete", input, completionResultSchema),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });

  return {
    isSaving: consentMutation.isPending || completionMutation.isPending,
    acceptConsent: consentMutation.mutateAsync,
    completeOnboarding: completionMutation.mutateAsync,
  };
}