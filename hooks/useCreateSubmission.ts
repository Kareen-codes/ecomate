"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { clearProofCodeCache, proofCodeQueryKey } from "@/hooks/proofCodeCache";
import { useMe } from "@/hooks/useMe";
import { walletQueryKey } from "@/hooks/wallet/queryKeys";
import {
  submissionCreateInputSchema,
  submissionCreateResponseSchema,
  type SubmissionCreateInput,
  type SubmissionCreateResponse,
} from "@/shared/schemas/submissions";
import type { ProofCode } from "@/shared/schemas/proofCodes";
import { signInUrl } from "@/shared/auth/redirects";

const apiEnvelopeSchema = z.object({
  data: z.unknown().optional(),
  error: z.object({ code: z.string().optional() }).optional(),
});

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  CONFLICT: "This activity could not be saved with those details. Check the weekly link and photos, then try again.",
  FORBIDDEN: "This account cannot log activities.",
  INTERNAL_ERROR: "We couldn’t save your activity right now. Check your connection and try again shortly.",
  NOT_FOUND: "We couldn’t find the activity details. Refresh the page and try again.",
  ONBOARDING_REQUIRED: "Complete onboarding before logging an activity.",
  PROOF_CODE_INVALID: "This proof code is invalid or has expired. Get a new code, then try again.",
  RATE_LIMITED: "Too many activity submissions. Wait a moment, then try again.",
  UNAUTHENTICATED: "Your sign-in is no longer active. Redirecting you to sign in.",
  UPLOAD_INVALID: "One or both photos could not be verified. Replace the photo and try again.",
  VALIDATION_ERROR: "Check the category, proof code, and photos, then try again.",
};

class SubmissionError extends Error {
  constructor(readonly code: string | null, readonly status: number | null, message: string) {
    super(message);
    this.name = "SubmissionError";
  }
}

function submissionError(code?: string, fallback?: string, status: number | null = null): SubmissionError {
  return new SubmissionError(
    code ?? null,
    status,
    (code && ERROR_MESSAGES[code]) || fallback || "Something went wrong. Your photos are still here; try again.",
  );
}

async function postSubmission(input: SubmissionCreateInput): Promise<SubmissionCreateResponse> {
  const parsedInput = submissionCreateInputSchema.safeParse(input);

  if (!parsedInput.success) {
    throw submissionError("VALIDATION_ERROR");
  }

  let response: Response;

  try {
    response = await fetch("/api/submissions", {
      method: "POST",
      cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(parsedInput.data),
    });
  } catch {
    throw submissionError(undefined, "Unable to reach EcoMate. Check your connection and try again.");
  }

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch {
    throw submissionError(
      response.status === 401 ? "UNAUTHENTICATED" : undefined,
      undefined,
      response.status,
    );
  }

  const envelope = apiEnvelopeSchema.safeParse(responseBody);

  if (!envelope.success) {
    throw submissionError();
  }

  if (!response.ok) {
    throw submissionError(envelope.data.error?.code, undefined, response.status);
  }

  const result = submissionCreateResponseSchema.safeParse(envelope.data.data);

  if (!result.success) {
    throw submissionError();
  }

  return result.data;
}

export function useCreateSubmission(userId: string): Readonly<{
  error: Readonly<{ code: string | null; message: string }> | null;
  isSaving: boolean;
  result: SubmissionCreateResponse | null;
  reset: () => void;
  submitSubmission: (input: SubmissionCreateInput) => void;
}> {
  const queryClient = useQueryClient();
  const member = useMe();
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: postSubmission,
    onError: (error) => {
      if (error instanceof SubmissionError && error.status === 401) {
        router.replace(signInUrl("/log"));
      }
    },
    onSuccess: async () => {
      clearProofCodeCache(userId);
      queryClient.setQueryData<ProofCode | null>(proofCodeQueryKey(userId), null);

      if (member.data?.capabilities.includes("wallet")) {
        await queryClient.invalidateQueries({ queryKey: walletQueryKey(userId) });
      }
    },
  });

  return {
    error:
      mutation.error instanceof SubmissionError
        ? { code: mutation.error.code, message: mutation.error.message }
        : mutation.error instanceof Error
          ? { code: null, message: mutation.error.message }
          : null,
    isSaving: mutation.isPending,
    result: mutation.data ?? null,
    reset: mutation.reset,
    submitSubmission: mutation.mutate,
  };
}