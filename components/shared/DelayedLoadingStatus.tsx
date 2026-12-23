"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { JSX } from "react";

const LONG_WAIT_DELAY_MS = 6000;

type DelayedLoadingStatusProps = Readonly<{
  label: string;
  longWaitMessage?: string;
}>;

export function DelayedLoadingStatus({
  label,
  longWaitMessage = "This page is taking longer than expected. We're still getting things ready.",
}: DelayedLoadingStatusProps): JSX.Element {
  const [isTakingLong, setIsTakingLong] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsTakingLong(true), LONG_WAIT_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div
      aria-atomic="true"
      aria-live="polite"
      aria-label={isTakingLong ? longWaitMessage : label}
      className="pointer-events-none absolute inset-0 z-10 flex min-h-full w-full flex-col items-center justify-center gap-3 text-center text-body text-muted-foreground"
      role="status"
    >
      <Loader2
        aria-hidden="true"
        className="size-12 shrink-0 animate-spin text-primary motion-reduce:animate-none"
      />
      {isTakingLong ? <span className="max-w-xs px-4">{longWaitMessage}</span> : null}
    </div>
  );
}