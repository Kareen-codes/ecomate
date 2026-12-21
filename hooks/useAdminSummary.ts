"use client";

import { useQuery } from "@tanstack/react-query";
import {
  adminSummaryApiResponseSchema,
  type AdminSummary,
} from "@/shared/schemas/admin";
import { adminSummaryQueryKey } from "@/hooks/admin/queryKeys";

async function fetchAdminSummary(): Promise<AdminSummary> {
  const response = await fetch("/api/admin/summary", {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Unable to load the admin summary.");
  }

  const payload: unknown = await response.json();
  const parsed = adminSummaryApiResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("The admin summary response was invalid.");
  }

  return parsed.data.data;
}

export function useAdminSummary() {
  return useQuery({ queryKey: adminSummaryQueryKey, queryFn: fetchAdminSummary });
}