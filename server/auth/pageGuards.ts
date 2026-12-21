import "server-only";
import { redirect } from "next/navigation";
import { getCapabilities, type Capability } from "@/server/config";
import { withDb } from "@/server/db";
import { requireUser } from "@/server/auth/guards";
import { requirePageUserId } from "@/server/auth/session";
import { getAuthenticatedDestination } from "@/shared/onboarding/routeRedirect";
import type { CurrentUser } from "@/server/auth/getCurrentUser";
import type { UserRole } from "@/server/auth/role";

type PageAccess = Readonly<{
  role: UserRole;
  onboarded?: boolean;
  capability?: Capability;
}>;

export async function requirePage(access: PageAccess): Promise<CurrentUser> {
  const clerkUserId = await requirePageUserId();
  const user = await withDb((db) => requireUser(db, clerkUserId));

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