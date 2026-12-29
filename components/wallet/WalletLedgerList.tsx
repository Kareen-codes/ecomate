import {
  ArrowLeftRight,
  ArrowUpRight,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  UnlockKeyhole,
  type LucideIcon,
} from "lucide-react";
import { formatEcoPoints } from "@/components/shared/EcoPointsAmount";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import type { WalletEntry } from "@/shared/schemas/wallet";

type WalletLedgerListProps = Readonly<{
  entries: readonly WalletEntry[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  onLoadMore: () => void;
}>;

const entryPresentation: Record<WalletEntry["type"], Readonly<{ title: string; icon: LucideIcon }>> = {
  EARN: { title: "EcoPoints earned", icon: Leaf },
  SPEND: { title: "EcoPoints spent", icon: ArrowUpRight },
  HOLD: { title: "Points held for a bid", icon: LockKeyhole },
  RELEASE: { title: "Bid hold released", icon: UnlockKeyhole },
  TRANSFER: { title: "EcoPoints transferred", icon: ArrowLeftRight },
};

function formatEntryDate(value: string): string {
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

  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getAmount(entry: WalletEntry): Readonly<{ value: string; label: string; color: string }> {
  if (entry.type === "HOLD" || entry.type === "RELEASE") {
    const amount = Math.abs(entry.deltaHeld);
    const sign = entry.deltaHeld > 0 ? "+" : "−";

    return {
      value: `${sign}${formatEcoPoints(amount)} held`,
      label: `${formatEcoPoints(amount)} EcoPoints ${entry.deltaHeld > 0 ? "held" : "released"}`,
      color: "text-foreground",
    };
  }

  if (entry.deltaBalance === 0) {
    return { value: "0 EcoPoints", label: "Zero EcoPoints credited", color: "text-muted-foreground" };
  }

  const amount = Math.abs(entry.deltaBalance);
  const credited = entry.deltaBalance > 0;

  return {
    value: `${credited ? "+" : "−"}${formatEcoPoints(amount)}`,
    label: `${formatEcoPoints(amount)} EcoPoints ${credited ? "credited" : "spent"}`,
    color: credited ? "text-success" : "text-foreground",
  };
}

export function WalletLedgerList({
  entries,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onLoadMore,
}: WalletLedgerListProps) {
  return (
    <section aria-labelledby="wallet-activity-title" className="rounded-xl border border-border bg-card shadow-xs">
      <h2 className="px-4 pt-4 text-h3 font-semibold text-foreground md:px-6 md:pt-6" id="wallet-activity-title">
        EcoPoints activity
      </h2>

      {entries.length === 0 ? (
        <EmptyState
          description="Log an activity to earn some."
          icon={Leaf}
          title="No EcoPoints yet"
        />
      ) : (
        <ul aria-label="Wallet transactions" className="mt-2 divide-y divide-border">
          {entries.map((entry) => {
            const presentation = entryPresentation[entry.type];
            const Icon = presentation.icon;
            const amount = getAmount(entry);

            return (
              <li className="flex min-h-16 items-center gap-3 px-4 py-3 md:px-6" key={entry.id}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-body font-semibold text-foreground">{presentation.title}</span>
                  <span className="text-caption text-muted-foreground">{formatEntryDate(entry.createdAt)}</span>
                </span>
                <span aria-label={amount.label} className={`shrink-0 text-right font-mono text-body font-semibold tabular-nums ${amount.color}`}>
                  {amount.value}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {hasNextPage ? (
        <div className="flex flex-col items-center gap-2 border-t border-border px-4 py-4">
          {isFetchNextPageError ? (
            <p className="text-body text-danger" role="alert">
              Couldn’t load more transactions. Try again.
            </p>
          ) : null}
          <Button
            aria-busy={isFetchingNextPage}
            disabled={isFetchingNextPage}
            type="button"
            variant="secondary"
            onClick={onLoadMore}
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