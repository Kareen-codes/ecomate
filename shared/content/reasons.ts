import type { SubmissionReasonCode } from "@/shared/schemas/submissions";

export const submissionRejectionGuidance = {
  UNCLEAR_PHOTO: "Take both photos in good light, with the items clearly in view.",
  CODE_NOT_VISIBLE: "Write the code on paper and keep it readable in the close-up photo.",
  WRONG_ACTION: "This activity didn't match the category. Check the guide before you log.",
  DUPLICATE: "This looks like a repeat of an earlier log.",
} satisfies Record<SubmissionReasonCode, string>;