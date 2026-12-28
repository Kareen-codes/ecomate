import "server-only";
import { and, count, eq, ne, sql } from "drizzle-orm";
import type { CurrentUser } from "@/server/auth/getCurrentUser";
import { ARM_RULES, config } from "@/server/config";
import type { Db } from "@/server/db";
import { activityCategories, proofCodes } from "@/server/db/schema/education";
import { studySettings } from "@/server/db/schema/study";
import { submissionPhotos, submissions } from "@/server/db/schema/submissions";
import { users } from "@/server/db/schema/users";
import { AppError } from "@/server/lib/AppError";
import { currentWeekly, type CurrentWeekly } from "@/server/modules/challenges";
import { earn, type LedgerTransaction } from "@/server/modules/ledger";
import { recordEvent } from "@/server/modules/study/events";

type PhotoKind = "WIDE" | "CLOSE_UP";

export type CreateSubmissionInput = Readonly<{
  categoryId: string;
  proofCode: string;
  photos: readonly Readonly<{ kind: PhotoKind; fileId: string }>[];
  templateId?: string;
  challengeId?: string;
  note?: string;
}>;

export type VerifiedSubmissionPhoto = Readonly<{
  kind: PhotoKind;
  fileId: string;
  filePath: string;
  mime: string;
  size: number;
}>;

export type CreateSubmissionOptions = Readonly<{
  random?: () => number;
  now?: Date;
}>;

export type CreateSubmissionResult = Readonly<{
  submissionId: string;
  status: typeof submissions.$inferSelect.status;
  creditedPoints: number;
}>;

type LockedUser = Pick<typeof users.$inferSelect, "id" | "role"> & Readonly<{
  arm: Exclude<typeof users.$inferSelect.arm, null>;
}>;
type PhotoMap = ReadonlyMap<PhotoKind, string>;

function photoMap(photos: readonly Readonly<{ kind: PhotoKind; fileId: string }>[]): PhotoMap {
  if (
    photos.length !== 2 ||
    photos.some(({ fileId }) => fileId.trim().length === 0) ||
    new Set(photos.map(({ kind }) => kind)).size !== 2 ||
    new Set(photos.map(({ fileId }) => fileId)).size !== 2
  ) {
    throw new AppError("VALIDATION_ERROR");
  }

  const byKind = new Map(photos.map(({ kind, fileId }) => [kind, fileId]));

  if (!byKind.has("WIDE") || !byKind.has("CLOSE_UP")) {
    throw new AppError("VALIDATION_ERROR");
  }

  return byKind;
}

function verifyPhotoPair(
  requestedPhotos: PhotoMap,
  verifiedPhotos: readonly VerifiedSubmissionPhoto[],
): readonly VerifiedSubmissionPhoto[] {
  if (
    verifiedPhotos.length !== 2 ||
    verifiedPhotos.some(({ filePath }) => filePath.trim().length === 0) ||
    new Set(verifiedPhotos.map(({ kind }) => kind)).size !== 2 ||
    new Set(verifiedPhotos.map(({ fileId }) => fileId)).size !== 2 ||
    verifiedPhotos.some(({ kind, fileId }) => requestedPhotos.get(kind) !== fileId)
  ) {
    throw new AppError("VALIDATION_ERROR");
  }

  return verifiedPhotos;
}

function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

function randomSource(options: CreateSubmissionOptions): () => number {
  return options.random ?? Math.random;
}

async function serializeUserSubmissions(tx: LedgerTransaction, userId: string): Promise<LockedUser> {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${userId}), 0)`);
  const [user] = await tx
    .select({ id: users.id, role: users.role, arm: users.arm })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new AppError("NOT_FOUND");
  }

  if (user.role !== "USER" || user.arm === null) {
    throw new AppError("FORBIDDEN");
  }

  return { ...user, arm: user.arm };
}

async function retryResult(
  tx: LedgerTransaction,
  proofCodeId: string,
  userId: string,
  categoryId: string,
  requestedPhotos: PhotoMap,
): Promise<CreateSubmissionResult> {
  const [existing] = await tx
    .select()
    .from(submissions)
    .where(eq(submissions.proofCodeId, proofCodeId))
    .limit(1);

  if (!existing || existing.userId !== userId) {
    throw new AppError("PROOF_CODE_INVALID");
  }

  const savedPhotos = await tx
    .select({ kind: submissionPhotos.kind, fileId: submissionPhotos.imagekitFileId })
    .from(submissionPhotos)
    .where(eq(submissionPhotos.submissionId, existing.id));
  const isMatchingRetry =
    existing.categoryId === categoryId &&
    savedPhotos.length === 2 &&
    savedPhotos.every(({ kind, fileId }) => requestedPhotos.get(kind) === fileId);

  if (!isMatchingRetry) {
    throw new AppError("CONFLICT");
  }

  return {
    submissionId: existing.id,
    status: existing.status,
    creditedPoints: existing.creditedPoints,
  };
}

export async function create(
  db: Db,
  user: CurrentUser,
  input: CreateSubmissionInput,
  verifiedPhotos: readonly VerifiedSubmissionPhoto[],
  options: CreateSubmissionOptions = {},
): Promise<CreateSubmissionResult> {
  if (input.challengeId !== undefined) {
    throw new AppError("VALIDATION_ERROR");
  }

  const requestedPhotos = photoMap(input.photos);
  const photosToSave = verifyPhotoPair(requestedPhotos, verifiedPhotos);
  const now = options.now ?? new Date();
  const proofCodeText = normalizeCode(input.proofCode);

  return db.transaction(async (tx) => {
    const lockedUser = await serializeUserSubmissions(tx, user.id);
    const [proofCode] = await tx
      .select()
      .from(proofCodes)
      .where(eq(proofCodes.code, proofCodeText))
      .for("update")
      .limit(1);

    if (!proofCode || proofCode.userId !== lockedUser.id) {
      throw new AppError("PROOF_CODE_INVALID");
    }

    if (proofCode.usedAt) {
      return retryResult(tx, proofCode.id, lockedUser.id, input.categoryId, requestedPhotos);
    }

    if (proofCode.expiresAt <= now) {
      throw new AppError("PROOF_CODE_INVALID");
    }

    await tx.update(proofCodes).set({ usedAt: now }).where(eq(proofCodes.id, proofCode.id));

    const [category] = await tx
      .select({ id: activityCategories.id, basePoints: activityCategories.basePoints })
      .from(activityCategories)
      .where(and(eq(activityCategories.id, input.categoryId), eq(activityCategories.isActive, true)))
      .limit(1);

    if (!category) {
      throw new AppError("NOT_FOUND");
    }

    const [study] = await tx
      .select({ phase: studySettings.phase })
      .from(studySettings)
      .where(eq(studySettings.id, 1))
      .limit(1);

    if (!study) {
      throw new AppError("INTERNAL_ERROR");
    }

    let weekly: CurrentWeekly | null = null;
    let weeklyCount = 0;

    if (input.templateId !== undefined) {
      weekly = await currentWeekly(tx, now);

      if (!weekly || weekly.template.id !== input.templateId) {
        throw new AppError("CONFLICT");
      }

      const [existingCount] = await tx
        .select({ count: count() })
        .from(submissions)
        .where(
          and(
            eq(submissions.userId, lockedUser.id),
            eq(submissions.templateId, weekly.template.id),
            eq(submissions.weekIndex, weekly.weekIndex),
            ne(submissions.status, "REJECTED"),
          ),
        );

      weeklyCount = existingCount?.count ?? 0;

      if (weeklyCount >= weekly.template.targetCount) {
        throw new AppError("CONFLICT");
      }
    }

    const armRules = ARM_RULES[lockedUser.arm];
    const auditSampled =
      armRules.review === "AUDIT_SAMPLE" && randomSource(options)() < config.AUDIT_SAMPLE_RATE;
    const status = armRules.review === "ALWAYS" || auditSampled ? "PENDING" : "UNREVIEWED";
    const [submission] = await tx
      .insert(submissions)
      .values({
        userId: lockedUser.id,
        categoryId: category.id,
        proofCodeId: proofCode.id,
        status,
        auditSelected: auditSampled,
        note: input.note?.trim() || null,
        templateId: weekly?.template.id ?? null,
        weekIndex: weekly?.weekIndex ?? null,
      })
      .returning();

    if (!submission) {
      throw new AppError("INTERNAL_ERROR");
    }

    await tx.insert(submissionPhotos).values(
      photosToSave.map(({ kind, fileId, filePath }) => ({
        submissionId: submission.id,
        kind,
        imagekitFileId: fileId,
        url: filePath,
      })),
    );

    await recordEvent(tx, lockedUser, study.phase, {
      name: "submission_created",
      payload: { submissionId: submission.id, category: category.id },
    });

    let creditedPoints = 0;

    if (armRules.credit === "ON_SUBMIT") {
      const categoryEarn = await earn(
        tx,
        lockedUser.id,
        category.basePoints,
        `submission:${submission.id}`,
        { refType: "submission", refId: submission.id },
      );
      creditedPoints = categoryEarn.deltaBalance;

      await tx
        .update(submissions)
        .set({ creditedPoints })
        .where(eq(submissions.id, submission.id));
    }

    const reachesWeeklyTarget = Boolean(
      weekly && weeklyCount + 1 === weekly.template.targetCount,
    );

    if (weekly && reachesWeeklyTarget && armRules.credit !== "ON_APPROVAL") {
      if (armRules.credit === "ON_SUBMIT") {
        await earn(
          tx,
          lockedUser.id,
          weekly.template.points,
          `weekly:${lockedUser.id}:${weekly.weekIndex}`,
          { refType: "submission", refId: submission.id },
          { kind: "weekly", templateId: weekly.template.id, weekIndex: weekly.weekIndex },
        );
      }

      await recordEvent(tx, lockedUser, study.phase, {
        name: "challenge_completed",
        payload: { challengeId: weekly.template.id, kind: "weekly" },
      });
    }

    return {
      submissionId: submission.id,
      status: submission.status,
      creditedPoints,
    };
  });
}