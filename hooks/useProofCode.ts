"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useMe } from "@/hooks/useMe";
import { proofCodeApiResponseSchema, type ProofCode } from "@/shared/schemas/proofCodes";

function secondsUntil(expiresAt: string, now: number): number {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1_000));
}

async function fetchProofCode(signal: AbortSignal): Promise<ProofCode> {
  const response = await fetch("/api/proof-codes", {
    method: "POST",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to load a proof code.");
  }

  const payload: unknown = await response.json();
  const parsed = proofCodeApiResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("The proof code response was invalid.");
  }

  return parsed.data.data;
}

export function useProofCode() {
  const [now, setNow] = useState(() => Date.now());
  const member = useMe();
  const memberId = member.data?.id ?? null;
  const query = useQuery({
    queryKey: ["proof-code", memberId],
    queryFn: ({ signal }) => fetchProofCode(signal),
    enabled: Boolean(memberId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const expiresAt = query.data?.expiresAt;

  useEffect(() => {
    if (!expiresAt) {
      return;
    }

    const timerId = window.setInterval(() => setNow(Date.now()), 1_000);

    return () => window.clearInterval(timerId);
  }, [expiresAt]);

  const refresh = async (): Promise<void> => {
    await query.refetch();
  };

  return {
    code: query.data?.code ?? null,
    secondsRemaining: query.data ? secondsUntil(query.data.expiresAt, now) : 0,
    isLoading:
      member.isPending ||
      (Boolean(memberId) && (query.isPending || query.isFetching)),
    error:
      member.isError || query.error ? "Unable to load your proof code. Try again." : null,
    refresh,
  };
}