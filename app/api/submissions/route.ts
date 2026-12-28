import { z } from "zod";
import { ARM_RULES, getCapabilities } from "@/server/config";
import { AppError } from "@/server/lib/AppError";
import { handle, ok } from "@/server/lib/http";
import { submissionRateLimit } from "@/server/lib/rateLimit";
import { verifyUpload } from "@/server/modules/files";
import { create, listOwn } from "@/server/modules/submissions";
import {
  submissionCreateInputSchema,
  submissionCreateResponseSchema,
  submissionListQuerySchema,
} from "@/shared/schemas/submissions";

export const GET = handle(
  {
    access: "user",
    onboarded: true,
    capability: "log",
    schema: z.undefined(),
    query: submissionListQuerySchema,
  },
  async ({ db, user, query }) => ok(await listOwn(db, user, query)),
);

export const POST = handle(
  {
    access: "user",
    onboarded: true,
    capability: "log",
    rateLimit: submissionRateLimit,
    schema: submissionCreateInputSchema,
  },
  async ({ db, user, body }) => {
    if (body.challengeId !== undefined) {
      throw new AppError("VALIDATION_ERROR");
    }

    const verifiedPhotos = await Promise.all(
      body.photos.map(async ({ kind, fileId }) => ({
        kind,
        ...(await verifyUpload(fileId, { userId: user.id })),
      })),
    );
    const result = await create(db, user, body, verifiedPhotos);
    const arm = user.arm;

    if (!arm) {
      throw new AppError("FORBIDDEN");
    }

    const response = {
      submissionId: result.submissionId,
      status: ARM_RULES[arm].review === "ALWAYS" ? "PENDING" : "UNREVIEWED",
      ...(ARM_RULES[arm].credit === "ON_SUBMIT" && getCapabilities(arm).includes("wallet")
        ? { creditedPoints: result.creditedPoints }
        : {}),
    };

    return ok(submissionCreateResponseSchema.parse(response));
  },
);