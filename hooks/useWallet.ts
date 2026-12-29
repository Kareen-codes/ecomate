"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { walletApiResponseSchema, type WalletResponse } from "@/shared/schemas/wallet";
import { walletQueryKey } from "@/hooks/wallet/queryKeys";
import { useMe } from "@/hooks/useMe";

async function fetchWallet(cursor: string | null, signal: AbortSignal): Promise<WalletResponse> {
  const search = new URLSearchParams();

  if (cursor) {
    search.set("cursor", cursor);
  }

  const query = search.size > 0 ? `?${search.toString()}` : "";
  const response = await fetch(`/api/wallet${query}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to load your EcoPoints wallet.");
  }

  const payload: unknown = await response.json();
  const parsed = walletApiResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("The EcoPoints wallet response was invalid.");
  }

  return parsed.data.data;
}

export function useWallet(enabled = true) {
  const member = useMe();
  const userId = member.data?.id ?? null;
  const walletAllowed =
    member.data?.role === "USER" &&
    Boolean(member.data.onboardedAt) &&
    member.data.capabilities.includes("wallet");

  return useInfiniteQuery({
    queryKey: walletQueryKey(userId),
    queryFn: ({ pageParam, signal }) => fetchWallet(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: enabled && !member.isPending && !member.isError && walletAllowed,
    staleTime: 15_000,
  });
}