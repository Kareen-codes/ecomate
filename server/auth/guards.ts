import "server-only";
import type { Db } from "@/server/db";
import { AppError } from "@/server/lib/AppError";
import { getCurrentUser, type CurrentUser } from "./getCurrentUser";
import { getSessionUserId } from "./session";

export async function requireUser(db: Db, clerkUserId?: string | null): Promise<CurrentUser> {
  const sessionUserId = clerkUserId === undefined ? await getSessionUserId() : clerkUserId;

  if (!sessionUserId) {
    throw new AppError("UNAUTHENTICATED");
  }

  return getCurrentUser(db, sessionUserId);
}