import type { Metadata } from "next";
import type { JSX } from "react";
import { Clock } from "lucide-react";
import { RecoveryPage } from "@/components/shared/RecoveryPage";

export const metadata: Metadata = {
  title: "Please try again soon | EcoMate",
  description: "Please wait a little before trying this again.",
};

export default function RateLimitedPage(): JSX.Element {
  return (
    <RecoveryPage
      description="You’ve tried this action a few times in a row. Please pause for a moment, then try again."
      icon={Clock}
      label="A short pause"
      tone="warning"
      title="Please try again in a little while."
    />
  );
}