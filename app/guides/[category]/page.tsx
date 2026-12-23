import { Suspense, type JSX } from "react";
import { notFound } from "next/navigation";
import { GuideReader } from "@/components/guides/GuideReader";
import { GuideViewedTracker } from "@/components/guides/GuideViewedTracker";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { requirePage } from "@/server/auth/pageGuards";
import { withDb } from "@/server/db";
import { getGuide } from "@/server/modules/education";
import { idParamSchema } from "@/shared/schemas/common";

type GuidePageProps = Readonly<{
  params: Promise<{ category: string }>;
}>;

export default function GuidePage({ params }: GuidePageProps): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <GuidePageContent params={params} />
    </Suspense>
  );
}

async function GuidePageContent({ params }: GuidePageProps): Promise<JSX.Element> {
  await requirePage({ role: "USER", onboarded: true, capability: "guides" });

  const { category: categoryParam } = await params;
  const parsedCategory = idParamSchema.safeParse({ id: categoryParam });

  if (!parsedCategory.success) {
    notFound();
  }

  const categoryGuide = await withDb((db) => getGuide(db, parsedCategory.data.id));

  if (!categoryGuide) {
    notFound();
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <GuideViewedTracker categoryId={categoryGuide.category.id} />
        <GuideReader
          categoryId={categoryGuide.category.id}
          category={categoryGuide.category}
          guide={categoryGuide.guide}
        />
      </main>
    </AppShell>
  );
}