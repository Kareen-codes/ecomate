"use client";

import { useEffect, useState, type JSX } from "react";
import { Lightbulb, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentTip, RECYCLING_TIPS, TIP_ROTATION_MINUTES, type RecyclingTip } from "@/shared/content/tips";

export function RotatingHomeTip(): JSX.Element {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const rotationIntervalMs = TIP_ROTATION_MINUTES * 60_000;
    let windowTimeoutId: number;
    const syncTimeoutId = window.setTimeout(() => setTipIndex(RECYCLING_TIPS.indexOf(getCurrentTip())), 0);

    const scheduleNextWindow = () => {
      const delay = rotationIntervalMs - (Date.now() % rotationIntervalMs);
      windowTimeoutId = window.setTimeout(() => {
        setTipIndex(RECYCLING_TIPS.indexOf(getCurrentTip()));
        scheduleNextWindow();
      }, delay);
    };

    scheduleNextWindow();

    return () => {
      window.clearTimeout(syncTimeoutId);
      window.clearTimeout(windowTimeoutId);
    };
  }, []);

  const tip = RECYCLING_TIPS[tipIndex] as RecyclingTip;

  return (
    <section
      aria-labelledby="home-tip-heading"
      className="rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <h2
          className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-caption font-medium text-accent-foreground"
          id="home-tip-heading"
        >
          <Lightbulb aria-hidden="true" className="size-4" />
          Today&apos;s tip
        </h2>
        <Button
          aria-label="Show next recycling tip"
          onClick={() => setTipIndex((currentIndex) => (currentIndex + 1) % RECYCLING_TIPS.length)}
          size="sm"
          variant="ghost"
        >
          Next tip
          <RotateCw aria-hidden="true" />
        </Button>
      </header>

      <p aria-atomic="true" aria-live="polite" className="mt-4 max-w-3xl text-body-lg text-foreground">
        {tip}
      </p>
      <p className="mt-3 text-caption text-muted-foreground">
        Tip {tipIndex + 1} of {RECYCLING_TIPS.length} · Updates every {TIP_ROTATION_MINUTES} minutes
      </p>
    </section>
  );
}