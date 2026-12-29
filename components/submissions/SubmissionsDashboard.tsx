"use client";

import { useState, type JSX } from "react";
import Link from "next/link";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { useMe } from "@/hooks/useMe";
import { useSubmissions } from "@/hooks/useSubmissions";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubmissionList } from "@/components/submissions/SubmissionList";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  SubmissionListResponse,
  SubmissionListStatus,
  SubmissionStatusCounts,
} from "@/shared/schemas/submissions";

type SubmissionFilterState = Readonly<{
  userId: string | null;
  status: SubmissionListStatus | null;
}>;

function statusCountLabel(
  status: SubmissionListStatus | null,
  counts: SubmissionStatusCounts | null,
): string {
  if (!counts) {
    return "";
  }

  if (status === null) {
    return ` (${counts.all})`;
  }

  if (status === "PENDING") {
    return ` (${counts.pending})`;
  }

  if (status === "APPROVED") {
    return ` (${counts.approved})`;
  }

  return ` (${counts.rejected})`;
}

function LoadingSubmissions(): JSX.Element {
  return (
    <section
      aria-busy="true"
      aria-label="Loading submissions"
      className="rounded-xl border border-border bg-card shadow-xs"
    >
      <ul className="divide-y divide-border">
        {[0, 1, 2, 3].map((row) => (
          <li className="flex items-center gap-3 px-4 py-4 md:px-6" key={row}>
            <Skeleton className="size-10 shrink-0 rounded-lg" />
            <span className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-44 max-w-full" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </span>
            <Skeleton className="h-6 w-24 rounded-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function handleStatusChange(value: string | null, onChange: (status: SubmissionListStatus | null) => void): void {
  if (value === null || value === "ALL") {
    onChange(null);
    return;
  }

  if (value === "PENDING" || value === "APPROVED" || value === "REJECTED") {
    onChange(value);
  }
}

export function SubmissionsDashboard(): JSX.Element {
  const member = useMe();
  const queryClient = useQueryClient();
  const userId = member.data?.id ?? null;
  const [filterState, setFilterState] = useState<SubmissionFilterState>({ userId: null, status: null });
  const status = filterState.userId === userId ? filterState.status : null;
  const query = useSubmissions(status);
  const firstPage = query.data?.pages[0];
  const cachedPage = queryClient
    .getQueriesData<InfiniteData<SubmissionListResponse, string>>({
      queryKey: ["submissions", userId],
    })
    .map(([, data]) => data?.pages[0])
    .find((page) => page !== undefined);
  const metadata = firstPage ?? cachedPage ?? null;
  const canFilterStatuses = Boolean(metadata?.statusFilters.length);
  const selectedTab = status ?? "ALL";
  const entries = query.data?.pages.flatMap((page) => page.entries) ?? [];
  const content = query.isPending ? (
    <LoadingSubmissions />
  ) : query.isError && entries.length === 0 ? (
    <ErrorState
      description="Your submissions couldn’t be loaded. Check your connection, then try again."
      onRetry={() => {
        void query.refetch();
      }}
    />
  ) : (
    <SubmissionList
      entries={entries}
      hasNextPage={Boolean(query.hasNextPage)}
      isFetchNextPageError={query.isFetchNextPageError}
      isFetchingNextPage={query.isFetchingNextPage}
      isFiltered={status !== null}
      onLoadMore={() => {
        void query.fetchNextPage();
      }}
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link className={buttonVariants({ size: "lg" })} href="/log">
            <Camera aria-hidden="true" />
            Log activity
          </Link>
        }
        description="Track your logged eco-actions, review status, and credited EcoPoints."
        title="My submissions"
      />

      {canFilterStatuses ? (
        <Tabs
          onValueChange={(value) =>
            handleStatusChange(value, (nextStatus) => setFilterState({ userId, status: nextStatus }))
          }
          value={selectedTab}
        >
          <TabsList aria-label="Filter submissions">
            <TabsTrigger value="ALL">All{statusCountLabel(null, metadata?.statusCounts ?? null)}</TabsTrigger>
            <TabsTrigger value="PENDING">
              Pending{statusCountLabel("PENDING", metadata?.statusCounts ?? null)}
            </TabsTrigger>
            <TabsTrigger value="APPROVED">
              Approved{statusCountLabel("APPROVED", metadata?.statusCounts ?? null)}
            </TabsTrigger>
            <TabsTrigger value="REJECTED">
              Rejected{statusCountLabel("REJECTED", metadata?.statusCounts ?? null)}
            </TabsTrigger>
          </TabsList>
          <TabsContent className="mt-4" value={selectedTab}>
            {content}
          </TabsContent>
        </Tabs>
      ) : (
        content
      )}
    </div>
  );
}