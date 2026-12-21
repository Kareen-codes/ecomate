"use client";

import posthog from "posthog-js";
import { useEffect } from "react";
import type { MeResponse } from "@/shared/schemas/me";

const PSEUDONYM_PATTERN = /^[a-f\d]{12}$/;

export function identifyPostHogUser(
  role: MeResponse["role"] | undefined,
  pseudonym: string | null | undefined,
): () => void {
  if (
    !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
    !process.env.NEXT_PUBLIC_POSTHOG_HOST
  ) {
    return () => undefined;
  }

  if (role === "USER" && pseudonym && PSEUDONYM_PATTERN.test(pseudonym)) {
    posthog.identify(pseudonym);
    return () => posthog.reset();
  }

  posthog.reset();
  return () => undefined;
}

export function usePostHogIdentity(profile: MeResponse | undefined): void {
  const role = profile?.role;
  const pseudonym = profile?.pseudonym;

  useEffect(() => identifyPostHogUser(role, pseudonym), [role, pseudonym]);
}