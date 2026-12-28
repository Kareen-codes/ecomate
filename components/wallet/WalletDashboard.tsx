"use client";

import { EcoPointsAmount, formatEcoPoints } from "@/components/shared/EcoPointsAmount";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { WalletLedgerList } from "@/components/wallet/WalletLedgerList";
import { useWallet } from "@/hooks/useWallet";

function WalletLoadingState() {
  return (
    <div aria-busy="true" aria-label="Loading wallet" className="flex flex-col gap-6">
      <Skeleton className="h-48 rounded-xl" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-4 w-56" />
      </div>
      <section className="rounded-xl border border-border bg-card p-4 md:p-6">
        <Skeleton className="mb-4 h-6 w-40" />
        <div className="flex flex-col divide-y divide-border">
          <Skeleton className="mb-3 h-12 w-full" />
          <Skeleton className="my-3 h-12 w-full" />
          <Skeleton className="mt-3 h-12 w-full" />
        </div>
      </section>
    </div>
  );
}

export function WalletDashboard() {
  const walletQuery = useWallet();
  const wallet = walletQuery.data?.pages[0];
  const entries = walletQuery.data?.pages.flatMap((page) => page.entries) ?? [];

  return (
    <>
      <PageHeader
        description="See what you can spend, what is held for active auction bids, and your daily earnings."
        title="Wallet"
      />

      {walletQuery.isPending && !wallet ? <WalletLoadingState /> : null}

      {walletQuery.isError && !wallet ? (
        <ErrorState
          description="Your wallet balance and transactions couldn’t be loaded. Check your connection and try again."
          onRetry={() => void walletQuery.refetch()}
        />
      ) : null}

      {wallet ? (
        <div className="flex flex-col gap-6">
          <section aria-labelledby="wallet-balance-title" className="rounded-xl border border-border bg-accent p-5 shadow-xs md:p-6">
            <h2 className="text-body font-semibold text-accent-foreground" id="wallet-balance-title">
              Spendable balance
            </h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <EcoPointsAmount amount={wallet.spendable} className="text-accent-foreground" size="stat" />
              <span className="font-mono text-stat font-semibold tabular-nums text-accent-foreground">EP</span>
            </div>
            <p className="mt-2 text-body text-accent-foreground">EcoPoints available to spend</p>
            <div className="mt-5 border-t border-accent-foreground/20 pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-body font-semibold text-accent-foreground">Held for active auction bids</h3>
                <span className="font-mono text-body-lg font-semibold tabular-nums text-accent-foreground">
                  {formatEcoPoints(wallet.held)} EP
                </span>
              </div>
              <p className="mt-1 text-body text-accent-foreground">
                Held points are reserved while a bid is active. They’re released if you’re outbid or settled when the auction closes.
              </p>
            </div>
          </section>

          <section aria-label="Daily earning progress" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-h3 font-semibold text-foreground">Daily earnings</h2>
              <p className="font-mono text-body font-medium tabular-nums text-muted-foreground">
                {formatEcoPoints(100 - wallet.capRemaining)} / 100 EcoPoints today
              </p>
            </div>
            <Progress aria-label="Daily EcoPoints earnings" max={100} value={100 - wallet.capRemaining}>
              <ProgressLabel className="sr-only">Daily earning cap progress</ProgressLabel>
            </Progress>
            <p className="text-caption text-muted-foreground">Daily earnings are capped at 100 EcoPoints per Lagos day.</p>
          </section>

          <WalletLedgerList
            entries={entries}
            hasNextPage={Boolean(walletQuery.hasNextPage)}
            isFetchNextPageError={walletQuery.isFetchNextPageError}
            isFetchingNextPage={walletQuery.isFetchingNextPage}
            onLoadMore={() => void walletQuery.fetchNextPage()}
          />
        </div>
      ) : null}
    </>
  );
}