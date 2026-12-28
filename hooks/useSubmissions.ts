"use client";

import {
  useInfiniteQuery,
  type InfiniteData,
  type UseInfiniteQueryResult,
} from "@tanstack/react-query";
import { useMe } from "@/hooks/useMe";
import { submissionsQueryKey } from "@/hooks/submissions/queryKeys";
import { POLL_INTERVALS_MS } from "@/shared/config";
import {
  submissionListApiResponseSchema,
  type SubmissionListResponse,
  type SubmissionListStatus,
} from "@/shared/schemas/submissions";

export type SubmissionsQueryResult = UseInfiniteQueryResult<
  InfiniteData<SubmissionListResponse, string>,
  Error
> & Readonly<{ userId: string | null }>;

async function fetchSubmissionPage(
  status: SubmissionListStatus | null,
  cursor: string | null,
  signal: AbortSignal,
): Promise<SubmissionListResponse> {
  const search = new URLSearchParams();

  if (status) {
    search.set("status", status);
  }

  if (cursor) {
    search.set("cursor", cursor);
  }

  const query = search.size > 0 ? `?${search.toString()}` : "";
  let response: Response;

  try {
    response = await fetch(`/api/submissions${query}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    throw new Error("Unable to reach EcoMate. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error("Unable to load your submissions. Try again.");
  }

  let responseBody: unknown;

  try {
    responseBody = await response.json();
  } catch {
    throw new Error("EcoMate returned an unexpected submissions response.");
  }

  const parsed = submissionListApiResponseSchema.safeParse(responseBody);

  if (!parsed.success) {
    throw new Error("EcoMate returned an unexpected submissions response.");
  }

  return parsed.data.data;
}

export function useSubmissions(status: SubmissionListStatus | null): SubmissionsQueryResult {
  const member = useMe();
  const userId = member.data?.id ?? null;
  const canViewSubmissions =
    member.data?.role === "USER" &&
    Boolean(member.data.onboardedAt) &&
    member.data.capabilities.includes("log");

  const query = useInfiniteQuery<
    SubmissionListResponse,
    Error,
    InfiniteData<SubmissionListResponse, string>,
    ReturnType<typeof submissionsQueryKey>,
    string
  >({
    queryKey: submissionsQueryKey(userId, status),
    queryFn: ({ pageParam, signal }) => fetchSubmissionPage(status, pageParam || null, signal),
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: !member.isPending && !member.isError && canViewSubmissions,
    refetchInterval: (query) =>
      query.state.data?.pages.some((page) => page.hasPending)
        ? POLL_INTERVALS_MS.submissions
        : false,
    staleTime: 15_000,
  });

  return { ...query, userId };
}