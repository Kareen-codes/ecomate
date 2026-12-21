import "server-only";
import { createHmac } from "node:crypto";
import { AppError } from "@/server/lib/AppError";

export function pseudonym(userId: string): string {
  const secret = process.env.PSEUDONYM_SECRET;

  if (!secret) {
    throw new AppError("INTERNAL_ERROR");
  }

  return createHmac("sha256", secret).update(userId).digest("hex").slice(0, 12);
}