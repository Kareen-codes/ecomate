import { Suspense, type JSX } from "react";
import { Wallet } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { requirePage } from "@/server/auth/pageGuards";

export default function WalletPage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <WalletPageContent />
    </Suspense>
  );
}

async function WalletPageContent(): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true, capability: "wallet" });

  return (
    <AppShell>
      <PageHeader
        description="Your EcoPoints wallet overview will be available here in a later update."
        title="Wallet"
      />
      <section className="rounded-xl border border-border bg-card shadow-xs">
        <EmptyState
          description="Your balance history and wallet activity will appear here when the Wallet feature is ready."
          icon={Wallet}
          title="Wallet coming soon"
        />
      </section>
    </AppShell>
  );
}