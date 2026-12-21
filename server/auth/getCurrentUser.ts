import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { users } from "@/server/db/schema/users";
import type { Db } from "@/server/db";
import { AppError } from "@/server/lib/AppError";
import { roleForEmail } from "./role";

export type CurrentUser = typeof users.$inferSelect;
export { roleForEmail } from "./role";

export async function getCurrentUser(
  db: Db,
  clerkUserId: string,
): Promise<CurrentUser> {
  const clerkMember = await currentUser();

  if (!clerkMember || clerkMember.id !== clerkUserId) {
    throw new AppError("UNAUTHENTICATED");
  }

  const email = clerkMember.primaryEmailAddress?.emailAddress;

  if (!email) {
    throw new AppError("UNAUTHENTICATED");
  }

  const role = roleForEmail(email);

  const [member] = await db
    .insert(users)
    .values({ clerkId: clerkUserId, email, role })
    .onConflictDoUpdate({
      target: users.clerkId,
      set: { email },
    })
    .returning();

  return member;
}