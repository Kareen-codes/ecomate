"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import {
  clearProofCodeCache,
  getProofCodeCacheSnapshot,
  getServerProofCodeCacheSnapshot,
  isProofCodeActive,
  proofCodeFreshTime,
  proofCodeQueryKey,
  subscribeToProofCodeCache,
  writeProofCodeCache,
} from "@/hooks/proofCodeCache";
import { proofCodeApiResponseSchema, type ProofCode } from "@/shared/schemas/proofCodes";
import { signInUrl } from "@/shared/auth/redirects";

const proofCodeApiErrorSchema = z.object({
  error: z.object({ code: z.string() }),
});

const PROOF_CODE_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  CONFLICT: "A proof code is already being prepared. Refresh the page and try again.",
  FORBIDDEN: "Proof codes are not available for this account.",
  INTERNAL_ERROR: "We couldn’t generate your proof code right now. Check your connection or try again shortly.",
  NOT_FOUND: "Your account could not be found. Sign out and sign in again.",
  ONBOARDING_REQUIRED: "Complete onboarding before requesting a proof code.",
  RATE_LIMITED: "You’ve requested proof codes too quickly. Wait a moment, then try again.",
  UNAUTHENTICATED: "Your sign-in is no longer active. Redirecting you to sign in.",
  VALIDATION_ERROR: "The proof-code request was incomplete. Refresh the page and try again.",
};

const PROOF_CODE_RETRY_DELAYS = [500, 1_000, 2_000] as const;

export class ProofCodeRequestError extends Error {
  constructor(
    readonly code: string | null,
    readonly retryable: boolean,
    readonly requiresSignIn: boolean,
    message: string,
  ) {
    super(message);
    this.name = "ProofCodeRequestError";
  }
}

export function isRetryableProofCodeError(error: unknown): boolean {
  return error instanceof ProofCodeRequestError && error.retryable;
}

export function proofCodeRetryDelay(attemptIndex: number): number {
  return PROOF_CODE_RETRY_DELAYS[attemptIndex] ?? PROOF_CODE_RETRY_DELAYS.at(-1)!;
}

export function shouldRetryProofCodeRequest(failureCount: number, error: unknown): boolean {
  return failureCount < PROOF_CODE_RETRY_DELAYS.length && isRetryableProofCodeError(error);
}

export function requiresSignInForProofCodeError(error: unknown): boolean {
  return error instanceof ProofCodeRequestError && error.requiresSignIn;
}

export function proofCodeErrorMessage(code: string | undefined): string {
  return (
    (code && PROOF_CODE_ERROR_MESSAGES[code]) ||
    "We couldn’t generate your proof code. Refresh the page and try again."
  );
}

function secondsUntil(expiresAt: string, now: number): number {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1_000));
}

export async function fetchProofCode(signal: AbortSignal): Promise<ProofCode> {
  let response: Response;

  try {
    response = await fetch("/api/proof-codes", {
      method: "POST",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }

    throw new ProofCodeRequestError(
      null,
      true,
      false,
      "Unable to reach EcoMate. Check your connection and try again.",
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    const requiresSignIn = response.status === 401;
    throw new ProofCodeRequestError(
      requiresSignIn ? "UNAUTHENTICATED" : null,
      !requiresSignIn && response.status >= 500,
      requiresSignIn,
      requiresSignIn
        ? proofCodeErrorMessage("UNAUTHENTICATED")
        : "EcoMate returned an unreadable proof-code response. Try again.",
    );
  }

  if (!response.ok) {
    const parsedError = proofCodeApiErrorSchema.safeParse(payload);
    const code = parsedError.success ? parsedError.data.error.code : null;
    const requiresSignIn = response.status === 401;
    throw new ProofCodeRequestError(
      code,
      response.status >= 500,
      requiresSignIn,
      proofCodeErrorMessage(code ?? undefined),
    );
  }

  const parsed = proofCodeApiResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new ProofCodeRequestError(
      null,
      true,
      false,
      "EcoMate returned an incomplete proof-code response. Refresh the page and try again.",
    );
  }

  return parsed.data.data;
}

export function useProofCode(userId: string) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const queryKey = proofCodeQueryKey(userId);
  const subscribe = useCallback(
    (listener: () => void) => subscribeToProofCodeCache(userId, listener),
    [userId],
  );
  const getSnapshot = useCallback(() => getProofCodeCacheSnapshot(userId), [userId]);
  const cacheSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerProofCodeCacheSnapshot,
  );
  const query = useQuery<ProofCode | null>({
    queryKey,
    queryFn: ({ signal }) => fetchProofCode(signal),
    enabled: (currentQuery) =>
      cacheSnapshot.checked &&
      !isProofCodeActive(cacheSnapshot.code, now) &&
      !isProofCodeActive(currentQuery.state.data, now),
    staleTime: ({ state }) => proofCodeFreshTime(state.data ?? cacheSnapshot.code, now),
    gcTime: 30 * 60 * 1_000,
    refetchOnWindowFocus: false,
    retry: shouldRetryProofCodeRequest,
    retryDelay: proofCodeRetryDelay,
  });
  const activeCode = isProofCodeActive(query.data, now)
    ? query.data
    : isProofCodeActive(cacheSnapshot.code, now)
      ? cacheSnapshot.code
      : null;
  const hasActiveCode = activeCode !== null;

  useEffect(() => {
    if (!hasActiveCode || !query.data) {
      return;
    }

    const timerId = window.setInterval(() => setNow(Date.now()), 1_000);

    return () => window.clearInterval(timerId);
  }, [hasActiveCode, query.data]);

  useEffect(() => {
    if (!query.data || !isProofCodeActive(query.data)) {
      return;
    }

    writeProofCodeCache(userId, query.data);
  }, [query.data, userId]);

  useEffect(() => {
    if (cacheSnapshot.code && !isProofCodeActive(cacheSnapshot.code, now)) {
      clearProofCodeCache(userId);
    }
  }, [cacheSnapshot.code, now, userId]);

  useEffect(() => {
    if (requiresSignInForProofCodeError(query.error)) {
      router.replace(signInUrl("/log"));
    }
  }, [query.error, router]);

  const refresh = async (): Promise<void> => {
    await query.refetch();
  };

  const isRestoring = !cacheSnapshot.checked;

  return {
    code: activeCode?.code ?? null,
    secondsRemaining: activeCode ? secondsUntil(activeCode.expiresAt, now) : 0,
    isLoading: isRestoring || ((query.isPending || query.isFetching) && !hasActiveCode),
    isRestoring,
    error: query.error instanceof Error
      ? query.error.message
      : query.error
        ? "We couldn’t generate your proof code. Refresh the page and try again."
        : null,
    refresh,
  };
}