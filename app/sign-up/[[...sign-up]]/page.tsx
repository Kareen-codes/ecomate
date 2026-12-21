import { SignUp } from "@clerk/nextjs";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import type { JSX } from "react";

export default function SignUpPage(): JSX.Element {
  return (
    <AuthPageShell>
      <SignUp
        forceRedirectUrl="/onboarding"
        signInFallbackRedirectUrl="/onboarding"
        signInUrl="/sign-in"
      />
    </AuthPageShell>
  );
}