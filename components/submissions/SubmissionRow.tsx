import Image from "next/image";
import { Camera } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatEcoPoints } from "@/components/shared/EcoPointsAmount";
import type { SubmissionListEntry } from "@/shared/schemas/submissions";

type SubmissionRowProps = Readonly<{ entry: SubmissionListEntry }>;

function formatCalendarDate(value: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatRelativeDate(value: string): string {
  const date = new Date(value);
  const elapsed = Date.now() - date.getTime();

  if (elapsed >= 0 && elapsed < 86_400_000) {
    if (elapsed < 60_000) {
      return "Just now";
    }

    const unit = elapsed < 3_600_000 ? "minute" : "hour";
    const count = unit === "minute" ? Math.floor(elapsed / 60_000) : Math.floor(elapsed / 3_600_000);

    return new Intl.RelativeTimeFormat("en-NG", { numeric: "auto" }).format(-count, unit);
  }

  return formatCalendarDate(value);
}

export function SubmissionRow({ entry }: SubmissionRowProps): JSX.Element {
  const [dateLabel, setDateLabel] = useState(() => formatCalendarDate(entry.createdAt));
  const showCredit =
    entry.creditedPoints !== undefined &&
    (entry.creditedPoints > 0 || entry.status === "UNREVIEWED" || entry.status === "APPROVED");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDateLabel(formatRelativeDate(entry.createdAt)), 0);

    return () => window.clearTimeout(timeoutId);
  }, [entry.createdAt]);

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center md:px-6">
      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
        {entry.thumbnailUrl ? (
          <Image
            alt=""
            className="object-cover"
            fill
            sizes="40px"
            src={entry.thumbnailUrl}
            unoptimized
          />
        ) : (
          <Camera aria-hidden="true" className="size-5 text-muted-foreground" />
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-body font-semibold text-foreground">{entry.categoryName}</span>
        {entry.rejectionGuidance ? (
          <span className="text-caption text-danger">{entry.rejectionGuidance}</span>
        ) : null}
        <span className="text-caption text-muted-foreground">
          {dateLabel}
          {entry.contextLabel ? ` · ${entry.contextLabel}` : ""}
        </span>
      </span>

      <span className="flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
        {showCredit ? (
          <span className="shrink-0 text-right font-mono text-body font-semibold tabular-nums text-success">
            +{formatEcoPoints(entry.creditedPoints ?? 0)} EcoPoints
          </span>
        ) : null}
        <StatusBadge kind="submission" value={entry.status} />
      </span>
    </li>
  );
}