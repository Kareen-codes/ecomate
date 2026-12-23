import { Suspense, type JSX } from "react";
import { GuideCategoryGrid } from "@/components/guides/GuideCategoryGrid";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { requirePage } from "@/server/auth/pageGuards";
import { withDb } from "@/server/db";
import { listCategories } from "@/server/modules/education";

export default function GuidesPage(): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <GuidesPageContent />
    </Suspense>
  );
}

async function GuidesPageContent(): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true, capability: "guides" });
  const categories = await withDb((db) => listCategories(db));

  return (
    <AppShell>
      <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <PageHeader
          title="Recycling guides"
          description="Learn what belongs in each collection and how to sort it safely."
        />
        <GuideCategoryGrid categories={categories} />
      </main>
    </AppShell>
  );
}