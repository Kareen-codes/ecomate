"use client";

import { useState, type JSX } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountdownTimer } from "@/components/log/CountdownTimer";

type ProofCodeBlockProps = Readonly<{
  code: string | null;
  secondsRemaining: number;
  isLoading: boolean;
  isRestoring: boolean;
  error: string | null;
  onRetry: () => void;
}>;

export function ProofCodeBlock({
  code,
  secondsRemaining,
  isLoading,
  isRestoring,
  error,
  onRetry,
}: ProofCodeBlockProps): JSX.Element {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  async function copyCode(): Promise<void> {
    if (!code) {
      return;
    }
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable");
      }

      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <section aria-labelledby="proof-code-heading" className="space-y-2 rounded-lg bg-muted p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-body font-semibold text-secondary-foreground" id="proof-code-heading">
          One-time proof code
        </h2>
        {code ? (
          <CountdownTimer
            isRefreshing={isLoading}
            onGetNewCode={onRetry}
            secondsRemaining={secondsRemaining}
          />
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-3">
        {code ? (
          <code className="text-stat font-mono font-semibold text-foreground">{code}</code>
        ) : isLoading ? (
          <span aria-live="polite" className="inline-flex items-center gap-2 text-stat font-semibold text-foreground">
            <Loader2 aria-hidden="true" className="size-6 shrink-0 animate-spin text-primary motion-reduce:animate-none" />
            <span>{isRestoring ? "Restoring saved code…" : "Generating…"}</span>
          </span>
        ) : (
          <code className="text-stat font-mono font-semibold text-foreground">Unavailable</code>
        )}
        <Button
          disabled={!code}
          onClick={() => void copyCode()}
          size="sm"
          type="button"
          variant="outline"
        >
          {copyState === "copied" ? (
            <Check aria-hidden="true" />
          ) : (
            <Copy aria-hidden="true" />
          )}
          {copyState === "copied" ? "Copied" : "Copy code"}
        </Button>
      </div>
      <p className="text-caption text-secondary-foreground">
        Write this code clearly on a piece of paper and keep it visible in both photos.
      </p>
      {error ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption text-danger" role="alert">
            {error}
          </p>
          {!code ? (
            <Button disabled={isLoading} onClick={onRetry} size="sm" type="button" variant="outline">
              Try again
            </Button>
          ) : null}
        </div>
      ) : null}
      {copyState === "copied" ? (
        <p className="text-caption text-success" role="status">
          Code copied.
        </p>
      ) : null}
      {copyState === "error" ? (
        <p className="text-caption text-danger" role="alert">
          Copy isn’t available here. Select and copy the code above.
        </p>
      ) : null}
    </section>
  );
}