"use client";

import { useRouter } from "next/navigation";
import type { JSX } from "react";
import { Button } from "@/components/ui/button";
import { returnToPreviousPage } from "@/components/shared/backNavigation";

export function BackButton(): JSX.Element {
  const router = useRouter();

  return (
    <Button
      className="w-full sm:w-auto"
      onClick={() => returnToPreviousPage(router, window.history.length)}
      size="lg"
      type="button"
    >
      Go back
    </Button>
  );
}