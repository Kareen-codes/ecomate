import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import type { JSX } from "react";

export default function OnboardingLoading(): JSX.Element {
  return <ProtectedPageLoading kind="onboarding" />;
}