import "server-only";
import { users } from "@/server/db/schema/users";

export type UserRole = typeof users.$inferSelect.role;

export function roleForEmail(email: string, adminEmails = process.env.ADMIN_EMAILS ?? ""): UserRole {
  const admins = new Set(
    adminEmails
      .split(",")
      .map((address) => address.trim().toLowerCase())
      .filter(Boolean),
  );

  return admins.has(email.trim().toLowerCase()) ? "ADMIN" : "USER";
}