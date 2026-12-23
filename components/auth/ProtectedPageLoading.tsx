import type { JSX } from "react";
import { BrandMark } from "@/components/landing/BrandMark";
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
    <main
      aria-busy="true"
      className="flex min-h-[100dvh] w-full flex-col bg-onboarding-canvas px-3 pt-3 sm:pt-4"
    >
      <header className="mx-auto flex w-full max-w-[1230px] items-center py-1">
        <BrandMark />
      </header>
      <section className="relative mt-1 flex w-full flex-1 flex-col rounded-2xl border border-onboarding-panel-border bg-onboarding-surface shadow-sm">
        <div
          aria-hidden="true"
          className="mx-auto w-full max-w-[840px] px-5 pb-8 pt-5 sm:px-0 sm:pb-8 sm:pt-10"
        >
          <div className="flex justify-start gap-1.5">
            <Skeleton className="size-2 rounded-full bg-onboarding-progress-track" />
            <Skeleton className="h-2 w-6 rounded-full bg-onboarding-progress" />
            <Skeleton className="size-2 rounded-full bg-onboarding-progress-track" />
            <Skeleton className="size-2 rounded-full bg-onboarding-progress-track" />
          </div>
        </div>

        <section
          aria-hidden="true"
          className="mx-auto w-full max-w-[1060px] px-5 py-6 sm:px-0 sm:py-6"
        >
          <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-5 lg:gap-16">
            <Skeleton className="size-8 rounded-lg bg-onboarding-option-border sm:size-10" />
            <div className="w-full max-w-[840px] space-y-6">
              <Skeleton className="h-9 w-64 max-w-full bg-onboarding-option-border" />
              <Skeleton className="h-4 w-80 max-w-full bg-onboarding-option-border" />
              <Skeleton className="h-4 w-56 max-w-full bg-onboarding-option-border" />
              <div className="grid max-w-[760px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
              </div>
              <div className="grid max-w-[760px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
                <Skeleton className="h-14 w-full rounded-lg bg-onboarding-option-border" />
              </div>
            </div>
          </div>
        </section>

        <footer aria-hidden="true" className="mt-auto px-5 py-4 sm:px-8">
          <div className="mx-auto flex w-full max-w-[1120px] justify-end">
            <Skeleton className="h-11 w-32 bg-onboarding-option-border" />
          </div>
        </footer>
        <DelayedLoadingStatus label="Preparing your onboarding steps" />
      </section>
    </main>
  );
}

function AdminContentLoading(): JSX.Element {
  return (
    <div aria-busy="true" className="relative flex min-h-80 flex-col gap-6">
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