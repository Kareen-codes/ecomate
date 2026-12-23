"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";

type GuideViewedReporter = (categoryId: string) => Promise<void>;

export function createGuideViewedReporter(fetcher: typeof fetch): GuideViewedReporter {
  const sentCategories = new Set<string>();

  return async (categoryId: string): Promise<void> => {
    if (sentCategories.has(categoryId)) {
      return;
    }

    sentCategories.add(categoryId);
    const response = await fetcher("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name: "guide_viewed", payload: { category: categoryId } }),
    });

    if (!response.ok) {
      throw new Error("Unable to record the guide view.");
    }
  };
}

export function useGuideViewed(categoryId: string): void {
  const [reporter] = useState<GuideViewedReporter>(() => createGuideViewedReporter(fetch));

  const { mutate } = useMutation({
    mutationFn: reporter,
    onError: (error: Error) => {
      console.error("[guide-viewed] Failed to record guide_viewed", error);
    },
  });

  useEffect(() => {
    mutate(categoryId);
  }, [categoryId, mutate]);
}