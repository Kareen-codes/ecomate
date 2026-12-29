import { Suspense, type JSX } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { SubmissionsDashboard } from "@/components/submissions/SubmissionsDashboard";
import { requirePage } from "@/server/auth/pageGuards";

export default function SubmissionsPage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <SubmissionsPageContent />
    </Suspense>
  );
}

async function SubmissionsPageContent(): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true, capability: "log" });

  return (
    <AppShell>
      <SubmissionsDashboard />
    </AppShell>
  );
}