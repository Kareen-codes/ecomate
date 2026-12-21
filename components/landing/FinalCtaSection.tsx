import Link from "next/link";
import type { JSX } from "react";

export function FinalCtaSection(): JSX.Element {
  return (
    <section className="bg-card">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center px-4 py-10 text-center sm:px-6 sm:py-12 lg:px-8">
        <h2 className="max-w-lg text-h2 font-semibold text-foreground">
          Start Your First Weekly Challenge Today
        </h2>
        <p className="mt-3 max-w-xl text-body text-muted-foreground">
          Create your free account in minutes, join this week’s challenge, and
          start earning EcoPoints.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-body font-semibold text-primary-foreground transition-colors duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          href="/sign-up"
        >
          Get started
        </Link>
      </div>
    </section>
  );
}