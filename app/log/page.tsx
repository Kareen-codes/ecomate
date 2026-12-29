import { Suspense, type JSX } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { PageHeader } from "@/components/shared/PageHeader";
import { LogActivityForm } from "@/components/log/LogActivityForm";
import { requirePage } from "@/server/auth/pageGuards";
import { withDb } from "@/server/db";
import { listCategories } from "@/server/modules/education";
import { weeklyProgress } from "@/server/modules/challenges";

type LogActivityPageProps = Readonly<{
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}>;

export default function LogActivityPage({ searchParams }: LogActivityPageProps): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <LogActivityPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LogActivityPageContent({ searchParams }: LogActivityPageProps): Promise<JSX.Element> {
  const user = await requirePage({
    role: "USER",
    onboarded: true,
    capability: "log",
    returnTo: "/log",
  });
  const query = await searchParams;
  let categories: Awaited<ReturnType<typeof listCategories>>;
  let weeklyProgressData: Awaited<ReturnType<typeof weeklyProgress>>;

  try {
    ({ categories, weeklyProgressData } = await withDb(async (db) => {
      const [activeCategories, progress] = await Promise.all([
        listCategories(db),
        weeklyProgress(db, user),
      ]);

      return { categories: activeCategories, weeklyProgressData: progress };
    }));
  } catch (error) {
    console.error("[/log] Failed to load active categories and weekly progress", error);
    throw error;
  }
  const requestedCategoryId = typeof query.category === "string" ? query.category : null;
  const initialCategoryId = categories.some(({ id }) => id === requestedCategoryId)
    ? requestedCategoryId
    : null;
  const weeklyAvailable = weeklyProgressData && !weeklyProgressData.done ? {
    template: {
      id: weeklyProgressData.template.id,
      title: weeklyProgressData.template.title,
      instruction: weeklyProgressData.template.instruction,
    },
    count: weeklyProgressData.count,
    target: weeklyProgressData.target,
  } : null;
  const requestedTemplateId = typeof query.template === "string" ? query.template : null;
  const initialTemplateId =
    weeklyAvailable?.template.id === requestedTemplateId ? weeklyAvailable.template.id : null;
  const unavailableTemplateRequested = Boolean(requestedTemplateId && !initialTemplateId);

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <div className="w-full max-w-[640px] space-y-6">
          <PageHeader
            title="Log an activity"
            description="Write your one-time proof code on paper and keep it in view as you capture both photos."
          />
          <LogActivityForm
            categories={categories}
            initialCategoryId={initialCategoryId}
            initialTemplateId={initialTemplateId}
            unavailableTemplateRequested={unavailableTemplateRequested}
            userId={user.id}
            weekly={weeklyAvailable}
          />
        </div>
      </main>
    </AppShell>
  );
}