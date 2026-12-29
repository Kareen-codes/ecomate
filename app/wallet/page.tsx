import { Suspense, type JSX } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { WalletDashboard } from "@/components/wallet/WalletDashboard";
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
      <WalletDashboard />
    </AppShell>
  );
}