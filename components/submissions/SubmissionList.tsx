import { LoaderCircle, ClipboardList } from "lucide-react";
import Link from "next/link";
import type { JSX } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button, buttonVariants } from "@/components/ui/button";
import { SubmissionRow } from "@/components/submissions/SubmissionRow";
import type { SubmissionListEntry } from "@/shared/schemas/submissions";

type SubmissionListProps = Readonly<{
  entries: readonly SubmissionListEntry[];
  isFiltered: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  onLoadMore: () => void;
}>;

export function SubmissionList({
  entries,
  isFiltered,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onLoadMore,
}: SubmissionListProps): JSX.Element {
  if (entries.length === 0) {
    return (
      <section aria-label="My submissions" className="rounded-xl border border-border bg-card shadow-xs">
        <EmptyState
          action={
            <Link className={buttonVariants({ size: "lg" })} href="/log">
              Log an activity
            </Link>
          }
          description={isFiltered ? "There are no submissions with this status." : "Your logged eco-actions will appear here."}
          icon={ClipboardList}
          title={isFiltered ? "No submissions to show" : "No submissions yet"}
        />
      </section>
    );
  }

  return (
    <section aria-label="My submissions" className="rounded-xl border border-border bg-card shadow-xs">
      <ul aria-label="Your submissions" className="divide-y divide-border">
        {entries.map((entry) => (
          <SubmissionRow entry={entry} key={entry.id} />
        ))}
      </ul>

      {hasNextPage || isFetchNextPageError ? (
        <div className="flex flex-col items-center gap-2 border-t border-border px-4 py-4">
          {isFetchNextPageError ? (
            <p className="text-body text-danger" role="alert">
              Couldn’t load more submissions. Try again.
            </p>
          ) : null}
          <Button
            aria-busy={isFetchingNextPage}
            disabled={isFetchingNextPage}
            onClick={onLoadMore}
            type="button"
            variant="secondary"
          >
            {isFetchingNextPage ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
                Loading more
              </>
            ) : isFetchNextPageError ? (
              "Try again"
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      ) : null}
    </section>
  );
}