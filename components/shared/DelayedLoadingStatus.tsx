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
    <p
      aria-atomic="true"
      aria-live="polite"
      aria-label={isTakingLong ? longWaitMessage : label}
      className={
        isTakingLong
          ? "inline-flex min-h-11 items-center gap-3 text-body text-muted-foreground"
          : "sr-only"
      }
      role="status"
    >
      {isTakingLong ? (
        <>
          <Loader2 aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin text-primary" />
          <span>{longWaitMessage}</span>
        </>
      ) : (
        label
      )}
    </p>
  );
}