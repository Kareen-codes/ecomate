import "server-only";
import { auth } from "@clerk/nextjs/server";
import { signInUrl } from "@/shared/auth/redirects";

export async function getSessionUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

export async function requirePageUserId(returnTo?: string): Promise<string> {
  const { userId } = await auth.protect({ unauthenticatedUrl: signInUrl(returnTo) });
  return userId;
}