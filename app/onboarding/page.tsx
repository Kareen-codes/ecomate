import { redirect } from "next/navigation";
import { requirePage } from "@/server/auth/pageGuards";
import { withDb } from "@/server/db";
import { getOnboardingStatus } from "@/server/modules/study";
import { getOnboardingRouteRedirect } from "@/shared/onboarding/routeRedirect";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import type { JSX } from "react";

export default async function OnboardingPage(): Promise<JSX.Element> {
  const member = await requirePage({ role: "USER" });
  const status = await withDb((db) => getOnboardingStatus(db, member.id));

  const destination = getOnboardingRouteRedirect("onboarding", Boolean(member.onboardedAt));

  if (destination) {
    redirect(destination);
  }

  return (
    <OnboardingFlow
      initialCapabilities={status.capabilities}
      initialHasConsent={status.hasConsent}
    />
  );
}