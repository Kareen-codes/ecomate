import type { JSX } from "react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const metrics = [
  { value: "24+", label: "Weekly Challenges" },
  { value: "1,240+", label: "Active Members" },
  { value: "48k+", label: "EcoPoints Earned" },
  { value: "320+", label: "Artworks Listed" },
];

const benefits = [
  {
    title: "Challenges",
    description:
      "Complete guided weekly and community eco-tasks. Verify each submission with wide and close-up proof photos using your unique proof code.",
    iconClass: "bg-success-subtle text-success",
    icon: "check",
  },
  {
    title: "EcoPoints",
    description:
      "Earn in-app EcoPoints through approved challenges, maintain a streak, and track your daily cap in your wallet.",
    iconClass: "bg-warning-subtle text-warning",
    icon: "leaf",
  },
  {
    title: "Art auction",
    description:
      "List recycled-material art, browse paper, metal, ceramic, plastic, and more—or bid on creator pieces using EcoPoints or money.",
    iconClass: "bg-info-subtle text-info",
    icon: "palette",
  },
];

export function BenefitsSection(): JSX.Element {
  return (
    <section
      aria-labelledby="benefits-heading"
      className="bg-background"
      id="benefits"
    >
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div id="challenges">
          <SectionHeading
            description="One rewarding sustainability economy for creators, recyclers, and collectors."
            id="benefits-heading"
            note="All figures below are illustrative examples, not live EcoMate data."
            title="Why Join EcoMate Today?"
          />
        </div>

        <div className="mt-7 grid grid-cols-2 border-y border-border py-4 md:grid-cols-4 md:py-5">
          {metrics.map((metric) => (
            <div className="px-2 py-2 text-center" key={metric.label}>
              <p className="font-mono text-stat font-semibold tabular-nums text-foreground">
                {metric.value}
              </p>
              <p className="mt-1 text-caption text-muted-foreground">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {benefits.map((benefit) => (
            <article
              className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
              key={benefit.title}
            >
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${benefit.iconClass}`}
              >
                {benefit.icon === "check" ? (
                  <svg fill="none" className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="m9 12 2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                ) : null}
                {benefit.icon === "leaf" ? (
                  <svg fill="none" className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M20 4c-9 0-14 3.4-14 10a6 6 0 0 0 6 6c6.6 0 8-7 8-16ZM5 20l9-9"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                ) : null}
                {benefit.icon === "palette" ? (
                  <svg fill="none" className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4l-.6-.6a1 1 0 0 1 .7-1.7H17a4 4 0 0 0 4-4c0-4.6-4-8.3-9-8.3Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M7.5 12h.01M10 7.5h.01M15 8.5h.01M17 12h.01"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="2.5"
                    />
                  </svg>
                ) : null}
              </span>
              <h3 className="mt-3 text-h3 font-semibold text-foreground">
                {benefit.title}
              </h3>
              <p className="mt-2 text-body text-muted-foreground">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
