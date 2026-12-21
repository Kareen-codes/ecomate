import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { requireUser } from "@/server/auth/guards";
import { getSessionUserId } from "@/server/auth/session";
import { withDb } from "@/server/db";
import { getAuthenticatedDestination } from "@/shared/onboarding/routeRedirect";
import type { JSX } from "react";

export default function SignInPage(): JSX.Element {
  return (
    <AuthPageShell>
      <RedirectAuthenticatedMember />
    </AuthPageShell>
  );
}

async function RedirectAuthenticatedMember(): Promise<JSX.Element> {
  const userId = await getSessionUserId();

  if (!userId) {
    return <SignIn forceRedirectUrl="/onboarding" signUpUrl="/sign-up" />;
  }

  const member = await withDb((db) => requireUser(db, userId));
  redirect(getAuthenticatedDestination(member.role, Boolean(member.onboardedAt)));
}