import { Skeleton } from "@/components/ui/skeleton";
import type { ReactNode } from "react";
import { DelayedLoadingStatus } from "@/components/shared/DelayedLoadingStatus";

type ShellLoadingProps = Readonly<{
  kind: "user" | "admin";
  children?: ReactNode;
}>;

export function ShellLoading({ kind, children }: ShellLoadingProps) {
  const hasChildren = children !== undefined && children !== null;

  return (
    <div aria-busy="true" className="min-h-dvh bg-background">
      <div
        aria-hidden="true"
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-60 lg:border-r lg:border-border lg:bg-card"
      >
        <div className="flex h-14 items-center border-b border-border px-4">
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          {kind === "admin" ? <Skeleton className="h-10 w-full" /> : null}
        </div>
      </div>
      <div className="lg:pl-60">
        <header
          aria-hidden="true"
          className="flex h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6 lg:px-8"
        >
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </header>
        <main className="relative mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-6 pb-24 sm:px-6 md:py-8 lg:px-8 lg:pb-8">
          {hasChildren ? (
            children
          ) : (
            <div aria-hidden="true" className="space-y-6">
              <div className="space-y-3">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-72 max-w-full" />
              </div>
              <section className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-24 w-full" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </section>
            </div>
          )}
          {!hasChildren ? <DelayedLoadingStatus label="Loading page" /> : null}
        </main>
      </div>
      {kind === "user" ? (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card p-2 lg:hidden"
        >
          <div className="grid grid-cols-4 gap-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ) : null}
    </div>
  );
}