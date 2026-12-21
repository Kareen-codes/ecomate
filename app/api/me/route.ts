import { and, count, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getCapabilities } from "@/server/config";
import { handle, ok } from "@/server/lib/http";
import { AppError } from "@/server/lib/AppError";
import { getDueSurvey, pseudonym } from "@/server/modules/study";
import { notifications } from "@/server/db/schema/notifications";
import { studySettings } from "@/server/db/schema/study";
import type { MeResponse } from "@/shared/schemas/me";

export const GET = handle(
  { access: "authenticated", schema: z.undefined() },
  async ({ db, user }) => {
    const [study] = await db
      .select({ phase: studySettings.phase, openSurvey: studySettings.openSurvey })
      .from(studySettings)
      .limit(1);

    if (!study) {
      throw new AppError("INTERNAL_ERROR");
    }

    const [unread] = await db
      .select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));

    let dueSurvey: MeResponse["dueSurvey"] = null;

    if (user.role === "USER" && user.onboardedAt && study.openSurvey) {
      dueSurvey = await getDueSurvey(db, user.id, study.openSurvey);
    }

    const data: MeResponse = {
      id: user.id,
      displayName: user.displayName,
      role: user.role,
      arm: user.arm,
      balance: getCapabilities(user.arm).includes("wallet") ? user.balance : null,
      onboardedAt: user.onboardedAt?.toISOString() ?? null,
      phase: study.phase,
      capabilities: getCapabilities(user.arm),
      pseudonym: user.role === "USER" ? pseudonym(user.id) : null,
      unreadCount: unread?.count ?? 0,
      dueSurvey,
    };

    return ok(data);
  },
);