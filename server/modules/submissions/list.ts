import "server-only";
import { and, count, desc, eq, lt, or, sql } from "drizzle-orm";
import type { CurrentUser } from "@/server/auth/getCurrentUser";
import { ARM_RULES, getCapabilities } from "@/server/config";
import type { Db } from "@/server/db";
import { challenges } from "@/server/db/schema/challenges";
import { activityCategories } from "@/server/db/schema/education";
import { submissionPhotos, submissions } from "@/server/db/schema/submissions";
import { AppError } from "@/server/lib/AppError";
import { signedUrl } from "@/server/modules/files";
import { submissionRejectionGuidance } from "@/shared/content/reasons";
import type {
  SubmissionListQuery,
  SubmissionListResponse,
  SubmissionStatusCounts,
} from "@/shared/schemas/submissions";

const SUBMISSION_PAGE_SIZE = 20;
const REVIEW_STATUS_FILTERS: SubmissionListResponse["statusFilters"] = ["PENDING", "APPROVED", "REJECTED"];

type SubmissionCursor = Readonly<{ id: string }>;
type StatusCountRow = Readonly<{ status: typeof submissions.$inferSelect.status; count: number }>;

function encodeCursor(id: string): string {
  return Buffer.from(id).toString("base64url");
}

function decodeCursor(cursor: string): SubmissionCursor {
  if (!/^[A-Za-z0-9_-]+$/.test(cursor) || cursor.length > 512) {
    throw new AppError("VALIDATION_ERROR");
  }

  const id = Buffer.from(cursor, "base64url").toString("utf8");

  if (
    Buffer.from(id).toString("base64url") !== cursor ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new AppError("VALIDATION_ERROR");
  }

  return { id };
}

function summarizeStatuses(rows: readonly StatusCountRow[]): SubmissionStatusCounts {
  const counts = new Map(rows.map(({ status, count: rowCount }) => [status, rowCount]));

  return {
    all: rows.reduce((total, { count: rowCount }) => total + rowCount, 0),
    pending: counts.get("PENDING") ?? 0,
    approved: counts.get("APPROVED") ?? 0,
    rejected: counts.get("REJECTED") ?? 0,
  };
}

export async function listOwn(
  db: Db,
  user: CurrentUser,
  query: SubmissionListQuery,
): Promise<SubmissionListResponse> {
  if (!user.arm) {
    throw new AppError("FORBIDDEN");
  }

  const canFilterReviewStatuses = ARM_RULES[user.arm].review === "ALWAYS";

  if (query.status && !canFilterReviewStatuses) {
    throw new AppError("VALIDATION_ERROR");
  }

  const userCondition = eq(submissions.userId, user.id);
  const countRows = canFilterReviewStatuses
    ? await db
        .select({ status: submissions.status, count: count() })
        .from(submissions)
        .where(userCondition)
        .groupBy(submissions.status)
    : [];
  const statusCounts = canFilterReviewStatuses ? summarizeStatuses(countRows) : null;
  const conditions = [userCondition];

  if (query.status) {
    conditions.push(eq(submissions.status, query.status));
  }

  if (query.cursor) {
    const cursor = decodeCursor(query.cursor);
    const cursorConditions = [eq(submissions.id, cursor.id), userCondition];

    if (query.status) {
      cursorConditions.push(eq(submissions.status, query.status));
    }

    const [cursorRow] = await db
      .select({ id: submissions.id, createdAt: submissions.createdAt })
      .from(submissions)
      .where(and(...cursorConditions))
      .limit(1);

    if (!cursorRow) {
      throw new AppError("VALIDATION_ERROR");
    }

    const cursorCondition = or(
      lt(submissions.createdAt, cursorRow.createdAt),
      and(eq(submissions.createdAt, cursorRow.createdAt), lt(submissions.id, cursorRow.id)),
    );

    if (!cursorCondition) {
      throw new AppError("INTERNAL_ERROR");
    }

    conditions.push(cursorCondition);
  }

  const rows = await db
    .select({
      id: submissions.id,
      categoryName: activityCategories.name,
      createdAt: submissions.createdAt,
      status: submissions.status,
      reasonCode: submissions.reasonCode,
      creditedPoints: submissions.creditedPoints,
      thumbnailPath: submissionPhotos.url,
      contextLabel: sql<string | null>`CASE
        WHEN ${submissions.challengeId} IS NOT NULL THEN ${challenges.title}
        WHEN ${submissions.templateId} IS NOT NULL THEN 'Weekly personal challenge'
        ELSE NULL
      END`,
    })
    .from(submissions)
    .innerJoin(activityCategories, eq(activityCategories.id, submissions.categoryId))
    .leftJoin(
      submissionPhotos,
      and(eq(submissionPhotos.submissionId, submissions.id), eq(submissionPhotos.kind, "WIDE")),
    )
    .leftJoin(challenges, eq(challenges.id, submissions.challengeId))
    .where(and(...conditions))
    .orderBy(desc(submissions.createdAt), desc(submissions.id))
    .limit(SUBMISSION_PAGE_SIZE + 1);
  const hasMore = rows.length > SUBMISSION_PAGE_SIZE;
  const page = rows.slice(0, SUBMISSION_PAGE_SIZE);
  const lastEntry = page[page.length - 1];

  if (hasMore && !lastEntry) {
    throw new AppError("INTERNAL_ERROR");
  }

  const walletAllowed = getCapabilities(user.arm).includes("wallet");
  const participantStatuses = ARM_RULES[user.arm].review === "ALWAYS";
  const entries = page.map(({ createdAt, reasonCode, thumbnailPath, ...row }) => {
    const status = participantStatuses ? row.status : "UNREVIEWED";
    const rejectionGuidance =
      participantStatuses && status === "REJECTED" && reasonCode
        ? submissionRejectionGuidance[reasonCode]
        : undefined;

    return {
      id: row.id,
      categoryName: row.categoryName,
      createdAt: createdAt.toISOString(),
      status,
      contextLabel: row.contextLabel,
      thumbnailUrl: thumbnailPath ? signedUrl(thumbnailPath) : null,
      ...(rejectionGuidance ? { rejectionGuidance } : {}),
      ...(walletAllowed ? { creditedPoints: row.creditedPoints } : {}),
    };
  });
  const nextCursor = hasMore && lastEntry ? encodeCursor(lastEntry.id) : null;

  return {
    entries,
    nextCursor,
    statusFilters: canFilterReviewStatuses ? REVIEW_STATUS_FILTERS : [],
    statusCounts,
    hasPending: Boolean(statusCounts && statusCounts.pending > 0),
  };
}