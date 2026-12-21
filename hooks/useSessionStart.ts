"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { MeResponse } from "@/shared/schemas/me";

const SESSION_STARTED_KEY = "ecomate.session-started";

async function sendSessionStarted(): Promise<void> {
  const response = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ name: "session_started", payload: {} }),
  });

  if (!response.ok) {
    throw new Error("Unable to record the session event.");
  }
}

export function useSessionStart(profile: MeResponse | undefined): void {
  const started = useRef(false);
  const { mutate } = useMutation({
    mutationFn: sendSessionStarted,
    onError: (error: Error) => {
      console.error("[session-start] Failed to record session_started", error);
    },
  });

  useEffect(() => {
    if (
      !profile ||
      profile.role !== "USER" ||
      !profile.onboardedAt ||
      started.current ||
      typeof window === "undefined"
    ) {
      return;
    }

    started.current = true;

    try {
      if (window.sessionStorage.getItem(SESSION_STARTED_KEY)) {
        return;
      }

      window.sessionStorage.setItem(SESSION_STARTED_KEY, "1");
    } catch (error) {
      console.error("[session-start] Could not access session storage", error);
    }

    mutate();
  }, [mutate, profile]);
}