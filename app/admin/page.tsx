import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { requirePage } from "@/server/auth/pageGuards";
import type { JSX } from "react";

export default function AdminPage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading kind="admin-content" />}>
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent(): Promise<JSX.Element> {
  await requirePage({ role: "ADMIN" });

  return (
    <>
      <PageHeader title="Admin" description="Review activity and manage EcoMate operations." />
      <section className="rounded-xl border border-border bg-card p-4 shadow-xs md:p-6">
        <EmptyState
          description="Operational queues will appear here as those screens are built."
          icon={ShieldCheck}
          title="Admin workspace"
        />
      </section>
    </>
  );
}