"use client";

import { useQuery } from "@tanstack/react-query";
import { meApiResponseSchema, type MeResponse } from "@/shared/schemas/me";
import { meQueryKey } from "@/hooks/me/queryKeys";

export class MeApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "MeApiError";
  }
}

async function fetchMe(): Promise<MeResponse> {
  const response = await fetch("/api/me", {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new MeApiError(response.status, "Unable to load your EcoMate profile.");
  }

  const payload: unknown = await response.json();
  const parsed = meApiResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("The EcoMate profile response was invalid.");
  }

  return parsed.data.data;
}

export function useMe() {
  return useQuery({ queryKey: meQueryKey, queryFn: fetchMe, staleTime: 15_000 });
}