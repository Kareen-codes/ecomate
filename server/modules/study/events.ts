import "server-only";
import { eq } from "drizzle-orm";
import type { Db } from "@/server/db";
import { activityCategories } from "@/server/db/schema/education";
import { researchEvents, studySettings } from "@/server/db/schema/study";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import { collectEvent } from "@/server/lib/requestContext";
import {
  clientResearchEventSchema,
  researchEventSchema,
  type ClientResearchEventInput,
  type ResearchEventInput,
} from "@/shared/schemas/events";
import { pseudonym } from "./pseudonym";

type StudyTransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];
type EventUser = Pick<typeof users.$inferSelect, "id" | "role" | "arm">;
type EventPhase = "ACTIVE" | "FOLLOW_UP";

export async function recordEvent(
  tx: StudyTransaction,
  user: EventUser,
  phase: EventPhase,
  event: ResearchEventInput,
): Promise<void> {
  if (user.role === "ADMIN") {
    return;
  }

  const parsedEvent = researchEventSchema.safeParse(event);

  if (!parsedEvent.success) {
    throw new AppError("VALIDATION_ERROR");
  }

  if (!user.arm) {
    throw new AppError("INTERNAL_ERROR");
  }

  const eventPseudonym = pseudonym(user.id);

  await tx.insert(researchEvents).values({
    userId: user.id,
    arm: user.arm,
    phase,
    name: parsedEvent.data.name,
    payload: parsedEvent.data.payload,
  });

  collectEvent({
    name: parsedEvent.data.name,
    payload: parsedEvent.data.payload,
    arm: user.arm,
    phase,
    pseudonym: eventPseudonym,
  });
}

export async function recordClientEvent(
  db: Db,
  user: EventUser,
  event: ClientResearchEventInput,
): Promise<void> {
  if (user.role === "ADMIN") {
    return;
  }

  const parsedEvent = clientResearchEventSchema.safeParse(event);

  if (!parsedEvent.success) {
    throw new AppError("VALIDATION_ERROR");
  }

  await db.transaction(async (tx) => {
    if (parsedEvent.data.name === "guide_viewed") {
      const [category] = await tx
        .select({ id: activityCategories.id })
        .from(activityCategories)
        .where(eq(activityCategories.id, parsedEvent.data.payload.category))
        .limit(1);

      if (!category) {
        throw new AppError("NOT_FOUND");
      }
    }

    const [study] = await tx
      .select({ phase: studySettings.phase })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .limit(1);

    if (!study) {
      throw new AppError("INTERNAL_ERROR");
    }

    await recordEvent(tx, user, study.phase, parsedEvent.data);
  });
}