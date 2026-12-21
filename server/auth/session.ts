import "server-only";
import { auth } from "@clerk/nextjs/server";

export async function getSessionUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

export async function requirePageUserId(): Promise<string> {
  const { userId } = await auth.protect({ unauthenticatedUrl: "/sign-in" });
  return userId;
}