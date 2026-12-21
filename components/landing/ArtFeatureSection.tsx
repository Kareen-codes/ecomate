import Image from "next/image";
import type { JSX } from "react";

export function ArtFeatureSection(): JSX.Element {
  return (
    <section
      aria-labelledby="art-feature-heading"
      className="border-b border-border bg-accent text-accent-foreground"
      id="art"
    >
      <div className="mx-auto grid w-full max-w-[1120px] gap-6 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-4 lg:px-8 lg:py-14">
        <div>
          <span className="inline-flex rounded-full bg-card px-2.5 py-1 text-caption font-medium text-success">
            Recycled art auction
          </span>
          <h2
            className="mt-3 text-display font-semibold text-foreground"
            id="art-feature-heading"
          >
            Turn Everyday Waste Into Art
          </h2>
          <p className="mt-3 text-body text-muted-foreground">
            Upcycle paper, metal, ceramic, plastic, and other materials into
            original artwork. Each listing goes through an AI material
            verification step before going live for bidding in EcoPoints or
            money.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-caption font-medium text-foreground">
              <svg
                aria-hidden="true"
                className="h-4 w-4 text-success"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="m9 12 2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              AI checked
            </span>
            <span className="text-caption text-muted-foreground">
              Example process, subject to future implementation.
            </span>
          </div>
        </div>

        <article className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="relative aspect-[4/3]">
            <Image
              alt="Handcrafted sculpture made from recycled plastic bottle caps"
              className="object-cover"
              fill
              sizes="(max-width: 1023px) 100vw, 25vw"
              src="/handcrafted-sculpture.jpg"
            />
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-h3 font-semibold text-foreground">
                Bottle-Cap Mosaic
              </h3>
              <span className="shrink-0 rounded-full bg-success-subtle px-2.5 py-1 font-mono text-caption font-medium tabular-nums text-success">
                180 EP
              </span>
            </div>
            <p className="mt-2 text-body text-muted-foreground">
              Crafted from cleaned, sorted soda caps.
            </p>
            <p className="mt-2 text-caption text-muted-foreground">
              Illustrative sample listing and points.
            </p>
          </div>
        </article>

        <article className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div>
            <span className="inline-flex rounded-full bg-success-subtle px-2.5 py-1 text-caption font-medium text-success">
              Example impact statement
            </span>
            <blockquote className="mt-3 font-serif text-body-lg italic leading-relaxed text-foreground">
              “Small, consistent actions can help keep useful materials in
              circulation.”
            </blockquote>
            <p className="mt-3 text-caption text-muted-foreground">
              Illustrative copy; not a measured or verified outcome.
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-3 text-caption text-muted-foreground">
            <span>Example listing limit</span>
            <span className="font-mono font-medium tabular-nums text-foreground">
              3 slots / day
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}