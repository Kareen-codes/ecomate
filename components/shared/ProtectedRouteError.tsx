"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";
import { OfflineBanner } from "@/components/layout/OfflineBanner";

export type ProtectedRouteErrorProps = Readonly<{
  error: unknown;
  retry: () => void;
}>;

export function ProtectedRouteError({ error, retry }: ProtectedRouteErrorProps) {
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  useEffect(() => {
    if (digest) {
      console.error("Signed-in page failed to render. Match this digest to the server log:", digest);
    }
  }, [digest]);

  return (
    <main className="min-h-dvh bg-background">
      <OfflineBanner />
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          description="A temporary connection or server issue interrupted this page. Check your connection, then try again."
          onRetry={retry}
        />
      </div>
    </main>
  );
}