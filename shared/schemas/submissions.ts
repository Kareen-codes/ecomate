import { z } from "zod";

const uuidSchema = z.string().uuid();
const submissionPhotoSchema = z
  .object({
    kind: z.enum(["WIDE", "CLOSE_UP"]),
    fileId: z.string().trim().min(1).max(255),
  })
  .strict();
const submissionPhotosSchema = z.array(submissionPhotoSchema).length(2).superRefine((photos, context) => {
  if (new Set(photos.map(({ kind }) => kind)).size !== 2) {
    context.addIssue({ code: "custom", message: "Each required photo kind must be provided once." });
  }

  if (new Set(photos.map(({ fileId }) => fileId)).size !== 2) {
    context.addIssue({ code: "custom", message: "Each photo must use a distinct uploaded file." });
  }
});

export const submissionCreateInputSchema = z
  .object({
    categoryId: uuidSchema,
    proofCode: z.string().trim().min(1).max(64),
    photos: submissionPhotosSchema,
    templateId: uuidSchema.optional(),
    challengeId: uuidSchema.optional(),
    note: z.string().trim().max(500).optional(),
  })
  .strict();

export const submissionCreateResponseSchema = z
  .object({
    submissionId: uuidSchema,
    status: z.enum(["UNREVIEWED", "PENDING"]),
    creditedPoints: z.number().int().nonnegative().optional(),
  })
  .strict();

export const submissionReasonCodeSchema = z.enum([
  "UNCLEAR_PHOTO",
  "CODE_NOT_VISIBLE",
  "WRONG_ACTION",
  "DUPLICATE",
]);

export const submissionListStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);

export const submissionListQuerySchema = z
  .object({
    status: submissionListStatusSchema.optional(),
    cursor: z.string().min(1).max(512).optional(),
  })
  .strict();

export const submissionListEntrySchema = z
  .object({
    id: uuidSchema,
    categoryName: z.string().min(1),
    createdAt: z.string().datetime(),
    status: z.enum(["UNREVIEWED", "PENDING", "APPROVED", "REJECTED"]),
    contextLabel: z.string().nullable(),
    thumbnailUrl: z.string().url().nullable(),
    rejectionGuidance: z.string().min(1).optional(),
    creditedPoints: z.number().int().nonnegative().optional(),
  })
  .strict();

export const submissionStatusCountsSchema = z
  .object({
    all: z.number().int().nonnegative(),
    pending: z.number().int().nonnegative(),
    approved: z.number().int().nonnegative(),
    rejected: z.number().int().nonnegative(),
  })
  .strict();

export const submissionListResponseSchema = z
  .object({
    entries: z.array(submissionListEntrySchema),
    nextCursor: z.string().min(1).max(512).nullable(),
    statusFilters: z.array(submissionListStatusSchema),
    statusCounts: submissionStatusCountsSchema.nullable(),
    hasPending: z.boolean(),
  })
  .strict();

export const submissionListApiResponseSchema = z
  .object({ data: submissionListResponseSchema })
  .strict();

export type SubmissionCreateInput = z.infer<typeof submissionCreateInputSchema>;
export type SubmissionCreateResponse = z.infer<typeof submissionCreateResponseSchema>;
export type SubmissionReasonCode = z.infer<typeof submissionReasonCodeSchema>;
export type SubmissionListStatus = z.infer<typeof submissionListStatusSchema>;
export type SubmissionListQuery = z.infer<typeof submissionListQuerySchema>;
export type SubmissionListEntry = z.infer<typeof submissionListEntrySchema>;
export type SubmissionStatusCounts = z.infer<typeof submissionStatusCountsSchema>;
export type SubmissionListResponse = z.infer<typeof submissionListResponseSchema>;