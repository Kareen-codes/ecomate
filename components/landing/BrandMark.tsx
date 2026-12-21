import type { JSX } from "react";

export function BrandMark(): JSX.Element {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-success">
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 20c0-6.2 2.3-10.3 7-13-1.1 7.3-3.4 11-7 11m0 2c0-5.3-1.8-8.5-6-10.5.6 5.7 2.6 8.5 6 9.5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </span>
      <span className="text-h3 font-semibold text-foreground">EcoMate</span>
    </span>
  );
}