"use client";

import { useState, type FormEvent, type JSX } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PhotoSlot } from "@/components/log/PhotoSlot";
import { ProofCodeBlock } from "@/components/log/ProofCodeBlock";
import { LogActivityResult } from "@/components/log/LogActivityResult";
import { useCreateSubmission } from "@/hooks/useCreateSubmission";
import { useProofCode } from "@/hooks/useProofCode";
import type { GuideCategorySummary } from "@/server/modules/education";

type LogWeeklyTemplate = Readonly<{
  template: Readonly<{ id: string; title: string; instruction: string }>;
  count: number;
  target: number;
}>;

type LogActivityFormProps = Readonly<{
  categories: readonly GuideCategorySummary[];
  initialCategoryId: string | null;
  initialTemplateId: string | null;
  unavailableTemplateRequested: boolean;
  userId: string;
  weekly: LogWeeklyTemplate | null;
}>;

export function LogActivityForm({
  categories,
  initialCategoryId,
  initialTemplateId,
  unavailableTemplateRequested,
  userId,
  weekly,
}: LogActivityFormProps): JSX.Element {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(initialCategoryId);
  const [attachWeeklyTemplate, setAttachWeeklyTemplate] = useState(
    Boolean(initialTemplateId && weekly?.template.id === initialTemplateId),
  );
  const [photoFileIds, setPhotoFileIds] = useState<{
    wideShot: string | null;
    closeUp: string | null;
  }>({ wideShot: null, closeUp: null });
  const [photoSlotsVersion, setPhotoSlotsVersion] = useState(0);
  const proofCode = useProofCode(userId);
  const submission = useCreateSubmission(userId);
  const router = useRouter();
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  const photosReady = Boolean(photoFileIds.wideShot && photoFileIds.closeUp);
  const isReady = Boolean(selectedCategory && proofCode.code && proofCode.secondsRemaining > 0 && photosReady);

  if (submission.result && selectedCategory) {
    return (
      <LogActivityResult
        categoryName={selectedCategory.name}
        onLogAnother={() => {
          submission.reset();
          setPhotoFileIds({ wideShot: null, closeUp: null });
          setPhotoSlotsVersion((version) => version + 1);
          router.refresh();
        }}
        result={submission.result}
      />
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (
      !selectedCategory ||
      !proofCode.code ||
      proofCode.secondsRemaining <= 0 ||
      !photoFileIds.wideShot ||
      !photoFileIds.closeUp
    ) {
      return;
    }

    submission.submitSubmission({
      categoryId: selectedCategory.id,
      proofCode: proofCode.code,
      photos: [
        { kind: "WIDE", fileId: photoFileIds.wideShot },
        { kind: "CLOSE_UP", fileId: photoFileIds.closeUp },
      ],
      ...(attachWeeklyTemplate && weekly ? { templateId: weekly.template.id } : {}),
    });
  }

  return (
    <form
      aria-busy={submission.isSaving}
      className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="activity-category">Activity category</Label>
          {selectedCategory ? (
            <Link
              className={buttonVariants({ variant: "link", size: "sm", className: "px-0" })}
              href={`/guides/${selectedCategory.id}`}
            >
              Read the guide
            </Link>
          ) : null}
        </div>
        <select
          className="h-11 w-full cursor-pointer rounded-lg border border-input bg-card px-3 text-body text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
          disabled={categories.length === 0}
          id="activity-category"
          name="categoryId"
          onChange={(event) => setSelectedCategoryId(event.target.value || null)}
          required
          value={selectedCategoryId ?? ""}
        >
          <option value="">
            {categories.length > 0 ? "Choose an activity category" : "No activity categories available"}
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {categories.length === 0 ? (
          <p className="text-caption text-muted-foreground" role="status">
            No active activity categories are configured for this environment yet. Please try again later.
          </p>
        ) : null}
      </div>

      <ProofCodeBlock
        code={proofCode.code}
        error={proofCode.error}
        isLoading={proofCode.isLoading}
        isRestoring={proofCode.isRestoring}
        onRetry={() => void proofCode.refresh()}
        secondsRemaining={proofCode.secondsRemaining}
      />

      <div className="grid grid-cols-2 gap-4">
        <PhotoSlot
          key={`wide-${photoSlotsVersion}`}
          id="wide-shot"
          label="Wide shot"
          onFileIdChange={(fileId) =>
            setPhotoFileIds((current) => ({ ...current, wideShot: fileId }))
          }
        />
        <PhotoSlot
          key={`close-${photoSlotsVersion}`}
          id="close-up"
          label="Close-up"
          onFileIdChange={(fileId) =>
            setPhotoFileIds((current) => ({ ...current, closeUp: fileId }))
          }
        />
      </div>

      {weekly ? (
        <section aria-labelledby="weekly-template-heading" className="space-y-3 rounded-lg bg-muted p-3">
          <div className="space-y-1">
            <h2 className="text-body font-semibold text-foreground" id="weekly-template-heading">
              This week&apos;s template
            </h2>
            <p className="text-body text-foreground">{weekly.template.title}</p>
            <p className="text-caption text-muted-foreground">{weekly.template.instruction}</p>
            <p className="text-caption text-muted-foreground">
              {weekly.count} of {weekly.target} activities logged this week.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              checked={attachWeeklyTemplate}
              id="attach-weekly-template"
              onCheckedChange={(checked) => setAttachWeeklyTemplate(checked === true)}
            />
            <Label className="text-body font-normal" htmlFor="attach-weekly-template">
              Count this activity toward this week&apos;s template
            </Label>
          </div>
        </section>
      ) : null}

      {unavailableTemplateRequested ? (
        <p className="text-caption text-muted-foreground" role="status">
          This week&apos;s template is no longer available to link. You can still log this activity.
        </p>
      ) : null}

      <div className="space-y-2">
        <Button
          aria-describedby={submission.error
            ? "activity-submit-notice activity-submit-error"
            : "activity-submit-notice"}
          className="w-full sm:w-auto"
          disabled={!isReady || submission.isSaving}
          size="lg"
          type="submit"
        >
          {submission.isSaving ? "Saving activity…" : "Log activity"}
        </Button>
        {submission.isSaving ? (
          <div className="space-y-2" role="status">
            <p className="text-body font-medium text-foreground">Saving your activity. Keep this page open.</p>
            <Progress aria-label="Saving activity" className="gap-0" value={null} />
          </div>
        ) : null}
        <p className="text-caption text-muted-foreground" id="activity-submit-notice" role="status">
          {submission.isSaving
            ? "Saving your activity. Keep this page open."
            : photosReady
              ? "Both photos are uploaded privately. You can log the activity when the proof code and category are ready."
              : "Choose a category, enter your proof code, and upload both photos to log this activity."}
        </p>
        {submission.error ? (
          <div className="space-y-2" id="activity-submit-error" role="alert">
            <p className="text-body text-danger">{submission.error.message}</p>
            {submission.error.code === "PROOF_CODE_INVALID" ? (
              <Button
                onClick={() => {
                  submission.reset();
                  void proofCode.refresh();
                }}
                size="sm"
                type="button"
                variant="outline"
              >
                Get a new code
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  );
}