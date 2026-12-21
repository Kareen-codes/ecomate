import type { JSX } from "react";

export function IntroSection(): JSX.Element {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center px-4 py-8 text-center sm:px-6 sm:py-10 lg:px-8">
        <svg
          aria-hidden="true"
          className="h-7 w-7 text-success"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 21c0-6.4 2.2-10.8 7-14-1 7.8-3.4 12-7 12m0 2C12 15 10 11.6 5 9c.5 6.7 2.8 10.1 7 11"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
        <p className="mt-3 max-w-[640px] text-h3 font-semibold text-foreground">
          Welcome to EcoMate, where everyday green habits turn into verified
          climate action, in-app EcoPoints, and creator-made recycled art.
        </p>
      </div>
    </section>
  );
}