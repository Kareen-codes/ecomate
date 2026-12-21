import type { Metadata } from "next";
import type { JSX } from "react";
import { Compass } from "lucide-react";
import { RecoveryPage } from "@/components/shared/RecoveryPage";

export const metadata: Metadata = {
  title: "Page not found | EcoMate",
  description: "We couldn’t find the page you were looking for.",
};

export default function NotFound(): JSX.Element {
  return (
    <RecoveryPage
      description="That address may be outdated, or the page may have moved. Go back and try again, or head home to find your way."
      icon={Compass}
      label="Page not found"
      tone="info"
      title="We couldn’t find this page."
    />
  );
}