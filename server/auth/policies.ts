import "server-only";
import { getCapabilities, type Capability } from "@/server/config";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import type { UserRole } from "./role";

type AccessUser = Pick<typeof users.$inferSelect, "role" | "arm" | "onboardedAt">;

export function requireOnboarded(user: AccessUser): void {
  if (user.role !== "USER") {
    throw new AppError("FORBIDDEN");
  }

  if (!user.onboardedAt) {
    throw new AppError("ONBOARDING_REQUIRED");
  }
}

export function requireRole<TUser extends Pick<typeof users.$inferSelect, "role">>(
  user: TUser,
  role: UserRole,
): TUser {
  if (user.role !== role) {
    throw new AppError("FORBIDDEN");
  }

  return user;
}

export function requireCapability(user: AccessUser, capability: Capability): void {
  requireRole(user, "USER");

  if (!getCapabilities(user.arm).includes(capability)) {
    throw new AppError("FORBIDDEN");
  }
}