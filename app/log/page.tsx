import { Suspense, type JSX } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { PageHeader } from "@/components/shared/PageHeader";
import { LogActivityForm } from "@/components/log/LogActivityForm";
import { requirePage } from "@/server/auth/pageGuards";
import {
  MOCK_LOG_CATEGORIES,
  resolveMockLogCategoryId,
} from "@/mocks/log";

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
  await requirePage({ role: "USER", onboarded: true, capability: "log" });
  const query = await searchParams;
  const initialCategoryId = resolveMockLogCategoryId(query.category, query.mockCategory);

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <div className="w-full max-w-[640px] space-y-6">
          <PageHeader
            title="Log an activity"
            description="Write your one-time proof code on paper and keep it in view as you capture both photos."
          />
          <LogActivityForm
            categories={MOCK_LOG_CATEGORIES}
            initialCategoryId={initialCategoryId}
          />
        </div>
      </main>
    </AppShell>
  );
}