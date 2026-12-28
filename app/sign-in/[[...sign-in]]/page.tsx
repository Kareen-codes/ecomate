import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { requireUser } from "@/server/auth/guards";
import { getSessionUserId } from "@/server/auth/session";
import { withDb } from "@/server/db";
import { signInRedirectTarget } from "@/shared/auth/redirects";
import { getAuthenticatedDestination } from "@/shared/onboarding/routeRedirect";
import type { JSX } from "react";

type SignInPageProps = Readonly<{
  searchParams: Promise<{ redirect_url?: string | string[] }>;
}>;

export default async function SignInPage({ searchParams }: SignInPageProps): Promise<JSX.Element> {
  const query = await searchParams;
  const returnTo = signInRedirectTarget(query.redirect_url);

  return (
    <AuthPageShell>
      <RedirectAuthenticatedMember returnTo={returnTo} />
    </AuthPageShell>
  );
}

async function RedirectAuthenticatedMember({ returnTo }: Readonly<{ returnTo: string }>): Promise<JSX.Element> {
  const userId = await getSessionUserId();

  if (!userId) {
    return <SignIn forceRedirectUrl={returnTo} signUpUrl="/sign-up" />;
  }

  const member = await withDb((db) => requireUser(db, userId));
  redirect(
    returnTo === "/log" && member.role === "USER" && member.onboardedAt
      ? returnTo
      : getAuthenticatedDestination(member.role, Boolean(member.onboardedAt)),
  );
}