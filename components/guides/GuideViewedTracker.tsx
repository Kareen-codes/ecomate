"use client";

import { useGuideViewed } from "@/hooks/useGuideViewed";

type GuideViewedTrackerProps = Readonly<{
  categoryId: string;
}>;

export function GuideViewedTracker({ categoryId }: GuideViewedTrackerProps): null {
  useGuideViewed(categoryId);
  return null;
}