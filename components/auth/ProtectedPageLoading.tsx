import type { JSX } from "react";
import { DelayedLoadingStatus } from "@/components/shared/DelayedLoadingStatus";
import { ShellLoading } from "@/components/layout/ShellLoading";
import { Skeleton } from "@/components/ui/skeleton";

type ProtectedPageLoadingProps = Readonly<{
  kind?: "user" | "admin-content" | "onboarding";
}>;

export function ProtectedPageLoading({ kind = "user" }: ProtectedPageLoadingProps): JSX.Element {
  if (kind === "user") {
    return <ShellLoading kind="user" />;
  }

  if (kind === "admin-content") {
    return <AdminContentLoading />;
  }

  return (
    <main aria-busy="true" className="w-full flex-1 bg-background px-4 py-6 md:py-8">
      <div className="mx-auto w-full max-w-[640px] space-y-6">
        <header className="space-y-3">
          <p className="text-body font-semibold text-primary">EcoMate</p>
          <div aria-hidden="true" className="space-y-3">
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </header>

        <section aria-hidden="true" className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-1 flex-1" />
            <Skeleton className="h-1 flex-1" />
            <Skeleton className="h-1 flex-1" />
            <Skeleton className="h-1 flex-1" />
          </div>
        </section>

        <section
          aria-hidden="true"
          className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
        >
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-20 w-full" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-full rounded-full" />
          </div>
          <div className="flex justify-end">
            <Skeleton className="h-11 w-28" />
          </div>
        </section>

        <DelayedLoadingStatus label="Preparing your onboarding steps" />
      </div>
    </main>
  );
}

function AdminContentLoading(): JSX.Element {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <div aria-hidden="true" className="space-y-3">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <section
        aria-hidden="true"
        className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-20 w-full" />
      </section>
      <DelayedLoadingStatus label="Checking your administrator access" />
    </div>
  );
}