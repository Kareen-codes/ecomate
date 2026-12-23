import { Suspense, type JSX } from "react";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { requirePage } from "@/server/auth/pageGuards";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { getCapabilities } from "@/server/config";
import { withDb } from "@/server/db";
import { listCategories } from "@/server/modules/education";

export default function HomePage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent(): Promise<JSX.Element> {
  const member = await requirePage({ role: "USER", onboarded: true });
  const capabilities = getCapabilities(member.arm);
  const categories = await withDb((db) => listCategories(db));

  return (
    <AppShell>
      <HomeDashboard
        balance={capabilities.includes("wallet") ? member.balance : null}
        canViewChallenges={capabilities.includes("challenges")}
        categories={categories.slice(0, 3)}
        displayName={member.displayName}
      />
    </AppShell>
  );
}