import { Suspense, type JSX } from "react";
import { Target } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { requirePage } from "@/server/auth/pageGuards";

export default function ChallengesPage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <ChallengesPageContent />
    </Suspense>
  );
}

async function ChallengesPageContent(): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true, capability: "challenges" });

  return (
    <AppShell>
      <PageHeader
        description="Community challenge details and progress will be available here in a later update."
        title="Challenges"
      />
      <section className="rounded-xl border border-border bg-card shadow-xs">
        <EmptyState
          description="Challenge listings and participation tools will appear here when the Challenges feature is ready."
          icon={Target}
          title="Challenges coming soon"
        />
      </section>
    </AppShell>
  );
}