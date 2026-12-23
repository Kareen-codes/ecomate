"use client";

import { useState, type FormEvent, type JSX } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhotoSlot } from "@/components/log/PhotoSlot";
import { ProofCodeBlock } from "@/components/log/ProofCodeBlock";
import { useProofCode } from "@/hooks/useProofCode";
import {
  MOCK_WEEKLY_CHALLENGE_ATTACHED,
  type MockLogCategory,
} from "@/mocks/log";

type LogActivityFormProps = Readonly<{
  categories: readonly MockLogCategory[];
  initialCategoryId: string | null;
}>;

export function LogActivityForm({
  categories,
  initialCategoryId,
}: LogActivityFormProps): JSX.Element {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(initialCategoryId);
  const [photoFileIds, setPhotoFileIds] = useState<{
    wideShot: string | null;
    closeUp: string | null;
  }>({ wideShot: null, closeUp: null });
  const proofCode = useProofCode();
  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  const photosReady = Boolean(photoFileIds.wideShot && photoFileIds.closeUp);

  return (
    <form
      className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
      onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="activity-category">Activity category</Label>
          {selectedCategory ? (
            <Link
              className={buttonVariants({ variant: "link", size: "sm", className: "px-0" })}
              href="/guides"
            >
              Read the guide
            </Link>
          ) : null}
        </div>
        <Select
          items={categories.map((category) => ({ value: category.id, label: category.name }))}
          name="categoryId"
          onValueChange={setSelectedCategoryId}
          required
          value={selectedCategoryId}
        >
          <SelectTrigger id="activity-category">
            <SelectValue placeholder="Choose an activity category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ProofCodeBlock
        code={proofCode.code}
        error={proofCode.error}
        isLoading={proofCode.isLoading}
        onRetry={() => void proofCode.refresh()}
        secondsRemaining={proofCode.secondsRemaining}
      />

      <div className="grid grid-cols-2 gap-4">
        <PhotoSlot
          id="wide-shot"
          label="Wide shot"
          onFileIdChange={(fileId) =>
            setPhotoFileIds((current) => ({ ...current, wideShot: fileId }))
          }
        />
        <PhotoSlot
          id="close-up"
          label="Close-up"
          onFileIdChange={(fileId) =>
            setPhotoFileIds((current) => ({ ...current, closeUp: fileId }))
          }
        />
      </div>

      {MOCK_WEEKLY_CHALLENGE_ATTACHED ? (
        <p className="text-caption text-muted-foreground">
          This will count toward this week&apos;s challenge once activity submissions are available.
        </p>
      ) : null}

      <div className="space-y-2">
        <Button
          aria-describedby="activity-submit-notice"
          className="w-full sm:w-auto"
          disabled
          size="lg"
          type="submit"
        >
          Submit activity
        </Button>
        <p className="text-caption text-muted-foreground" id="activity-submit-notice" role="status">
          {photosReady
            ? "Both photos are uploaded privately. Activity submission will be available in a later update."
            : "Photos upload privately. Activity submission will be available in a later update."}
        </p>
      </div>
    </form>
  );
}