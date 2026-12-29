import "server-only";
import { redirect } from "next/navigation";
import { getCapabilities, type Capability } from "@/server/config";
import { withDb } from "@/server/db";
import { requireUser } from "@/server/auth/guards";
import { AppError } from "@/server/lib/AppError";
import { requirePageUserId } from "@/server/auth/session";
import { getAuthenticatedDestination } from "@/shared/onboarding/routeRedirect";
import { signInUrl } from "@/shared/auth/redirects";
import type { CurrentUser } from "@/server/auth/getCurrentUser";
import type { UserRole } from "@/server/auth/role";

type PageAccess = Readonly<{
  role: UserRole;
  onboarded?: boolean;
  capability?: Capability;
  returnTo?: string;
}>;

export async function requirePage(access: PageAccess): Promise<CurrentUser> {
  const clerkUserId = await requirePageUserId(access.returnTo);
  let user: CurrentUser;

  try {
    user = await withDb((db) => requireUser(db, clerkUserId));
  } catch (error) {
    if (error instanceof AppError && error.code === "UNAUTHENTICATED") {
      redirect(signInUrl(access.returnTo));
    }

    throw error;
  }

  if (
    access.onboarded !== undefined &&
    user.role === "USER" &&
    Boolean(user.onboardedAt) !== access.onboarded
  ) {
    redirect(access.onboarded ? "/onboarding" : "/home");
  }

  if (user.role !== access.role) {
    redirect(getAuthenticatedDestination(user.role, Boolean(user.onboardedAt)));
  }

  if (access.capability && !getCapabilities(user.arm).includes(access.capability)) {
    redirect(user.onboardedAt ? "/home" : "/onboarding");
  }

  return user;
}