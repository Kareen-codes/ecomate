"use client";

import Image from "next/image";
import { Camera, CircleAlert, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type JSX } from "react";
import { Button } from "@/components/ui/button";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { useProofUpload } from "@/hooks/useProofUpload";

export type PhotoSlotState =
  | Readonly<{ status: "empty" }>
  | Readonly<{ status: "preview"; previewUrl: string }>
  | Readonly<{ status: "uploading"; progress: number; previewUrl: string }>
  | Readonly<{ status: "error"; message: string; previewUrl?: string; retryable?: boolean }>;

type PhotoSlotProps = Readonly<{
  id: string;
  label: string;
  onFileIdChange?: (fileId: string | null) => void;
  state?: PhotoSlotState;
}>;

const EMPTY_STATE: PhotoSlotState = { status: "empty" };
const NOOP_FILE_ID_CHANGE = () => {};

export function PhotoSlot({
  id,
  label,
  onFileIdChange = NOOP_FILE_ID_CHANGE,
  state: stateOverride,
}: PhotoSlotProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const upload = useProofUpload(onFileIdChange);
  const displayState: PhotoSlotState = stateOverride ?? (
    upload.state.status === "uploading" && localPreviewUrl
      ? { status: "uploading", progress: upload.state.progress, previewUrl: localPreviewUrl }
      : upload.state.status === "error"
        ? {
            status: "error",
            message: upload.state.message,
            previewUrl: localPreviewUrl ?? undefined,
            retryable: upload.state.retryable,
          }
        : localPreviewUrl
          ? { status: "preview", previewUrl: localPreviewUrl }
          : EMPTY_STATE
  );
  const previewUrl =
    displayState.status === "preview" || displayState.status === "uploading"
      ? displayState.previewUrl
      : displayState.status === "error"
        ? displayState.previewUrl
        : null;
  const previewImage = previewUrl ? (
    <Image
      alt={`${label} preview`}
      className="object-cover"
      fill
      sizes="(max-width: 640px) 50vw, 320px"
      src={previewUrl}
      unoptimized
    />
  ) : null;

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.currentTarget.files?.[0];

    if (file) {
      setLocalPreviewUrl(URL.createObjectURL(file));
      void upload.uploadFile(file);
      event.currentTarget.value = "";
    }
  }

  function removePhoto(): void {
    upload.reset();
    setLocalPreviewUrl(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const progressValue =
    displayState.status === "uploading"
      ? Math.min(100, Math.max(0, displayState.progress))
      : 0;

  return (
    <section className="space-y-2">
      <div className="relative">
        <label
          className="block space-y-2"
          htmlFor={id}
        >
          <span className="block text-body font-semibold text-foreground">{label}</span>
          <div
            className={`relative flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-lg bg-card transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${
              previewUrl
                ? "border border-border"
                : "border-2 border-dashed border-input hover:bg-muted"
            }`}
          >
            {previewImage ?? (displayState.status === "error" ? (
              <span className="flex flex-col items-center gap-2 px-3 text-center text-caption text-danger">
                <CircleAlert aria-hidden="true" className="size-5" />
                Photo upload failed
              </span>
            ) : (
              <span className="flex flex-col items-center gap-2 px-3 text-center text-caption text-muted-foreground">
                <Camera aria-hidden="true" className="size-5" />
                Tap to capture {label.toLowerCase()}
              </span>
            ))}
            {displayState.status === "uploading" ? (
              <Progress
                aria-label={`${label} upload progress`}
                className="absolute inset-x-0 bottom-0 z-10 gap-2 bg-card/90 p-3"
                value={progressValue}
              >
                <ProgressLabel className="text-caption text-secondary-foreground">
                  Uploading {label.toLowerCase()}
                </ProgressLabel>
                <ProgressValue />
              </Progress>
            ) : null}
            <input
              ref={inputRef}
              accept="image/*"
              capture="environment"
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              disabled={displayState.status === "uploading"}
              id={id}
              onChange={handleFileChange}
              type="file"
            />
          </div>
        </label>
        {previewUrl ? (
          <Button
            aria-label={`Remove ${label.toLowerCase()} photo`}
            className="absolute right-2 top-2 z-20"
            onClick={removePhoto}
            size="icon-sm"
            type="button"
            variant="outline"
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      {displayState.status === "error" ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption text-danger" role="alert">
            {displayState.message}
          </p>
          {displayState.retryable === false ? null : (
            <Button onClick={upload.retry} size="sm" type="button" variant="outline">
              Retry upload
            </Button>
          )}
        </div>
      ) : displayState.status === "preview" ? (
        <p className="text-caption text-success" role="status">
          Photo uploaded privately.
        </p>
      ) : null}
    </section>
  );
}