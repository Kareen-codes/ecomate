import "server-only";
import { randomInt } from "node:crypto";
import { and, count, eq, isNotNull, sql } from "drizzle-orm";
import {
  ARM_ASSIGNMENT_LOCK_ID,
  getCapabilities,
  type Capability,
  type StudyArm,
} from "@/server/config";
import type { Db } from "@/server/db";
import { consents, studySettings, surveyResponses } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import type { CompleteOnboardingInput } from "@/shared/schemas/onboarding";
import { scoreBaseline } from "./scoring";
import { recordEvent } from "./events";

const STUDY_ARMS: StudyArm[] = ["A", "B", "C"];
type StudyTransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];

export async function getOnboardingStatus(
  db: Db,
  userId: string,
): Promise<{ hasConsent: boolean; capabilities: Capability[] }> {
  const [consent] = await db
    .select({ id: consents.id })
    .from(consents)
    .where(eq(consents.userId, userId))
    .limit(1);

  const [member] = await db
    .select({ arm: users.arm })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return {
    hasConsent: Boolean(consent),
    capabilities: getCapabilities(member?.arm ?? null),
  };
}

export async function acceptConsent(
  db: Db,
  userId: string,
  consentVersion: string,
): Promise<{ capabilities: Capability[] }> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${ARM_ASSIGNMENT_LOCK_ID})`);

    const [member] = await tx
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .for("update");

    if (!member || member.role !== "USER") {
      throw new AppError("FORBIDDEN");
    }

    if (member.onboardedAt) {
      throw new AppError("CONFLICT");
    }

    const [existingConsent] = await tx
      .select({ id: consents.id })
      .from(consents)
      .where(eq(consents.userId, userId))
      .limit(1);

    if (existingConsent) {
      throw new AppError("CONFLICT");
    }

    const [settings] = await tx
      .select({ phase: studySettings.phase })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .limit(1);

    if (!settings) {
      throw new AppError("INTERNAL_ERROR");
    }

    const arm = member.arm ?? (await assignArm(tx));

    await tx.insert(consents).values({ userId, textVersion: consentVersion });

    if (!member.arm) {
      await tx.update(users).set({ arm }).where(eq(users.id, userId));
    }

    const eventUser = { id: member.id, role: member.role, arm };

    await recordEvent(tx, eventUser, settings.phase, {
      name: "consent_accepted",
      payload: {},
    });

    if (!member.arm) {
      await recordEvent(tx, eventUser, settings.phase, {
        name: "arm_assigned",
        payload: { arm },
      });
    }

    return { capabilities: getCapabilities(arm) };
  });
}

export async function completeOnboarding(
  db: Db,
  userId: string,
  input: CompleteOnboardingInput,
): Promise<{ onboarded: true }> {
  return db.transaction(async (tx) => {
    const [member] = await tx
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .for("update");

    if (!member || member.role !== "USER") {
      throw new AppError("FORBIDDEN");
    }

    if (member.onboardedAt) {
      throw new AppError("CONFLICT");
    }

    if (!member.arm) {
      throw new AppError("ONBOARDING_REQUIRED");
    }

    const [consent] = await tx
      .select({ id: consents.id })
      .from(consents)
      .where(eq(consents.userId, userId))
      .limit(1);

    if (!consent) {
      throw new AppError("ONBOARDING_REQUIRED");
    }

    const capabilities = getCapabilities(member.arm);
    const canPersonalise = capabilities.includes("personalisation");
    const preferences = input.rewardPreferences ?? [];

    if (canPersonalise && preferences.length === 0) {
      throw new AppError("VALIDATION_ERROR");
    }

    if (!canPersonalise && preferences.length > 0) {
      throw new AppError("VALIDATION_ERROR");
    }

    const [settings] = await tx
      .select({ phase: studySettings.phase })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .limit(1);

    if (!settings) {
      throw new AppError("INTERNAL_ERROR");
    }

    const scores = scoreBaseline(input.survey);

    await tx.insert(surveyResponses).values({
      userId,
      phase: "BASELINE",
      answers: input.survey,
      attitudeScore: scores.attitudeScore.toString(),
      knowledgeScore: scores.knowledgeScore.toString(),
    });

    await tx
      .update(users)
      .set({
        rewardPreferences: canPersonalise ? preferences : null,
        onboardedAt: new Date(),
      })
      .where(eq(users.id, userId));

    await recordEvent(tx, member, settings.phase, {
      name: "survey_submitted",
      payload: { phase: "BASELINE" },
    });

    return { onboarded: true };
  });
}

async function assignArm(tx: StudyTransaction): Promise<StudyArm> {
  const rows = await tx
    .select({ arm: users.arm, members: count() })
    .from(users)
    .where(and(eq(users.role, "USER"), isNotNull(users.arm)))
    .groupBy(users.arm);
  const counts: Record<StudyArm, number> = { A: 0, B: 0, C: 0 };

  for (const row of rows) {
    if (row.arm) {
      counts[row.arm] = row.members;
    }
  }

  const smallestCount = Math.min(...Object.values(counts));
  const leastAssignedArms = STUDY_ARMS.filter((arm) => counts[arm] === smallestCount);

  return leastAssignedArms[randomInt(leastAssignedArms.length)];
}