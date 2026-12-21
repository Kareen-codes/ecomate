import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense, type JSX } from "react";
import { ProtectedPageLoading } from "@/components/auth/ProtectedPageLoading";
import { AppShell } from "@/components/layout/AppShell";
import { SurveyFlow } from "@/components/surveys/SurveyFlow";
import { requirePage } from "@/server/auth/pageGuards";
import { withDb } from "@/server/db";
import { studySettings } from "@/server/db/schema/study";
import { AppError } from "@/server/lib/AppError";
import { getDueSurvey } from "@/server/modules/study";
import { surveySubmissionPhaseSchema } from "@/shared/schemas/surveys";

type SurveyPageProps = Readonly<{
  params: Promise<{ phase: string }>;
}>;

export default function SurveyPage({ params }: SurveyPageProps): JSX.Element {
  return (
    <Suspense fallback={<ProtectedPageLoading />}>
      <SurveyPageContent params={params} />
    </Suspense>
  );
}

async function SurveyPageContent({ params }: SurveyPageProps): Promise<JSX.Element> {
  const { phase: phaseParam } = await params;
  const parsedPhase = surveySubmissionPhaseSchema.safeParse(phaseParam);

  if (!parsedPhase.success) {
    redirect("/home");
  }

  const member = await requirePage({ role: "USER", onboarded: true });
  const dueSurvey = await withDb(async (db) => {
    const [study] = await db
      .select({ openSurvey: studySettings.openSurvey })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .limit(1);

    if (!study) {
      throw new AppError("INTERNAL_ERROR");
    }

    return getDueSurvey(db, member.id, study.openSurvey);
  });

  if (dueSurvey !== parsedPhase.data) {
    redirect("/home");
  }

  return (
    <AppShell>
      <SurveyFlow phase={parsedPhase.data} />
    </AppShell>
  );
}