import Image from "next/image";
import Link from "next/link";
import type { JSX } from "react";

export function HeroSection(): JSX.Element {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-display font-semibold text-foreground">
            Small actions. Real impact.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-body text-muted-foreground sm:text-body-lg">
            Complete weekly eco-challenges, earn in-app EcoPoints, and turn
            everyday waste into auction-ready art.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-body font-semibold text-primary-foreground transition-colors duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="/sign-up"
            >
              Get started
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-5 text-body font-semibold text-foreground transition-colors duration-150 ease-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="/sign-in"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-8 grid items-center gap-4 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_2fr_minmax(0,1fr)]">
          <article className="order-2 rounded-xl border border-border bg-card p-4 shadow-sm lg:order-1">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-success-subtle px-2.5 py-1 text-caption font-medium text-success">
                Weekly challenge
              </span>
              <span className="font-mono text-caption font-medium tabular-nums text-foreground">
                +50 EP
              </span>
            </div>
            <h2 className="mt-3 text-h3 font-semibold text-foreground">
              Plastic Bottle Sort
            </h2>
            <p className="mt-1 text-body text-muted-foreground">
              Upload wide and close-up proof photos with your unique proof
              code.
            </p>
            <p className="mt-3 text-caption text-muted-foreground">
              Illustrative challenge and points only.
            </p>
          </article>

          <div className="relative order-1 aspect-[3/2] overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:order-2">
            <Image
              alt="A small green plant in a light-colored pot on a bright surface"
              className="object-cover"
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 58vw"
              src="/flower-pot.jpg"
            />
          </div>

          <article className="order-3 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div aria-hidden="true" className="flex -space-x-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-success-subtle text-caption font-medium text-success">
                A
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-info-subtle text-caption font-medium text-info">
                C
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-muted text-caption font-medium text-muted-foreground">
                M
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-success-subtle text-caption font-medium text-success">
                E
              </span>
            </div>
            <p className="mt-3 font-mono text-stat font-semibold tabular-nums text-foreground">
              1,240+
            </p>
            <p className="text-body text-muted-foreground">
              Active eco-creators &amp; members
            </p>
            <p className="mt-3 text-caption text-muted-foreground">
              Illustrative sample figure, not live data.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}