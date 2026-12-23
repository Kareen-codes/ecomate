import "server-only";
import { randomInt } from "node:crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { config } from "@/server/config";
import type { Db } from "@/server/db";
import { proofCodes } from "@/server/db/schema/education";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";

export function generateProofCode(): string {
  return Array.from({ length: config.PROOF_CODE_LENGTH }, () =>
    config.PROOF_CODE_ALPHABET.charAt(randomInt(config.PROOF_CODE_ALPHABET.length)),
  ).join("");
}

export async function issueProofCode(
  db: Db,
  userId: string,
  now: Date = new Date(),
): Promise<Readonly<{ code: string; expiresAt: string }>> {
  return db.transaction(async (tx) => {
    const [member] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .for("update");

    if (!member) {
      throw new AppError("NOT_FOUND");
    }

    const [activeCode] = await tx
      .select({ code: proofCodes.code, expiresAt: proofCodes.expiresAt })
      .from(proofCodes)
      .where(
        and(
          eq(proofCodes.userId, userId),
          isNull(proofCodes.usedAt),
          gt(proofCodes.expiresAt, now),
        ),
      )
      .orderBy(desc(proofCodes.createdAt))
      .limit(1);

    if (activeCode) {
      return { code: activeCode.code, expiresAt: activeCode.expiresAt.toISOString() };
    }

    const expiresAt = new Date(now.getTime() + config.PROOF_CODE_TTL_MINUTES * 60_000);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateProofCode();
      const [createdCode] = await tx
        .insert(proofCodes)
        .values({ userId, code, expiresAt })
        .onConflictDoNothing({ target: proofCodes.code })
        .returning({ code: proofCodes.code, expiresAt: proofCodes.expiresAt });

      if (createdCode) {
        return { code: createdCode.code, expiresAt: createdCode.expiresAt.toISOString() };
      }
    }

    throw new AppError("INTERNAL_ERROR");
  });
}