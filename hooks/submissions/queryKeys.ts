import type { SubmissionListStatus } from "@/shared/schemas/submissions";

export function submissionsQueryKey(
  userId: string | null,
  status: SubmissionListStatus | null,
): readonly ["submissions", string | null, SubmissionListStatus | null] {
  return ["submissions", userId, status];
}