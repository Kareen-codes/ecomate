import { Leaf } from "lucide-react";
import { requirePage } from "@/server/auth/pageGuards";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import type { JSX } from "react";

export default async function HomePage(): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true });

  return (
    <AppShell>
      <PageHeader title="Home" description="Your EcoMate activity and progress." />
      <section className="rounded-xl border border-border bg-card p-4 shadow-xs md:p-6">
        <EmptyState
          description="Your activity and weekly progress will appear here as you begin."
          icon={Leaf}
          title="Your home is ready"
        />
      </section>
    </AppShell>
  );
}