"use client";

import { upload as uploadToImageKit } from "@imagekit/next";
import { useEffect, useRef, useState } from "react";
import { uploadAuthApiResponseSchema } from "@/shared/schemas/uploads";

type UploadState =
  | Readonly<{ status: "empty" }>
  | Readonly<{ status: "uploading"; progress: number }>
  | Readonly<{ status: "uploaded" }>
  | Readonly<{ status: "error"; message: string; retryable: boolean }>;

type UseProofUploadResult = Readonly<{
  state: UploadState;
  uploadFile: (file: File) => Promise<void>;
  retry: () => void;
  reset: () => void;
}>;

export function useProofUpload(onFileIdChange: (fileId: string | null) => void): UseProofUploadResult {
  const [state, setState] = useState<UploadState>({ status: "empty" });
  const controllerRef = useRef<AbortController | null>(null);
  const selectedFileRef = useRef<File | null>(null);
  const onFileIdChangeRef = useRef(onFileIdChange);

  useEffect(() => {
    onFileIdChangeRef.current = onFileIdChange;
  }, [onFileIdChange]);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  async function uploadFile(file: File): Promise<void> {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    selectedFileRef.current = file;
    onFileIdChangeRef.current(null);
    setState({ status: "uploading", progress: 0 });

    try {
      const authResponse = await fetch("/api/uploads/auth", {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });

      if (!authResponse.ok) {
        throw new Error("Unable to start the upload.");
      }

      const authPayload: unknown = await authResponse.json();
      const parsedAuth = uploadAuthApiResponseSchema.safeParse(authPayload);

      if (!parsedAuth.success) {
        throw new Error("The upload authorization response was invalid.");
      }

      const auth = parsedAuth.data.data;

      if (!auth.allowedMime.includes(file.type) || file.size > auth.maxBytes) {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message: `Choose a supported image no larger than ${Math.ceil(auth.maxBytes / 1_048_576)} MB.`,
            retryable: false,
          });
        }
        return;
      }

      const result = await uploadToImageKit({
        token: auth.token,
        expire: auth.expire,
        signature: auth.signature,
        publicKey: auth.publicKey,
        file,
        fileName: file.name,
        folder: auth.folder,
        isPrivateFile: true,
        useUniqueFileName: true,
        abortSignal: controller.signal,
        onProgress: (event) => {
          if (!controller.signal.aborted && event.lengthComputable && event.total > 0) {
            setState({
              status: "uploading",
              progress: (event.loaded / event.total) * 100,
            });
          }
        },
      });

      if (!result.fileId) {
        throw new Error("ImageKit did not return a file ID.");
      }

      if (!controller.signal.aborted) {
        onFileIdChangeRef.current(result.fileId);
        setState({ status: "uploaded" });
      }
    } catch {
      if (!controller.signal.aborted) {
        onFileIdChangeRef.current(null);
        setState({
          status: "error",
          message: "This photo could not be uploaded. Try again.",
          retryable: true,
        });
      }
    }
  }

  function retry(): void {
    if (selectedFileRef.current) {
      void uploadFile(selectedFileRef.current);
    }
  }

  function reset(): void {
    controllerRef.current?.abort();
    controllerRef.current = null;
    selectedFileRef.current = null;
    onFileIdChangeRef.current(null);
    setState({ status: "empty" });
  }

  return { state, uploadFile, retry, reset };
}