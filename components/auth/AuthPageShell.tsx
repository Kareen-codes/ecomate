import type { JSX, ReactNode } from "react";
import { Suspense } from "react";
import { DelayedLoadingStatus } from "@/components/shared/DelayedLoadingStatus";
import { Skeleton } from "@/components/ui/skeleton";

type Props = Readonly<{
  children: ReactNode;
}>;

export function AuthPageShell({ children }: Props): JSX.Element {
  return (
    <main className="flex flex-1 items-start justify-center bg-background px-4 py-10 sm:py-12">
      <Suspense fallback={<AuthLoading />}>
        {children}
      </Suspense>
    </main>
  );
}

function AuthLoading(): JSX.Element {
  return (
    <section
      aria-busy="true"
      className="relative w-full max-w-[420px] space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8"
    >
      <div aria-hidden="true" className="space-y-5">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56 max-w-full" />
        </div>
        <Skeleton className="h-11 w-full" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-11 w-full" />
        </div>
        <Skeleton className="h-11 w-full" />
      </div>
      <DelayedLoadingStatus label="Loading secure sign-in options" />
    </section>
  );
}