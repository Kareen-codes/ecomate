import type { JSX } from "react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const partnerCategories = [
  {
    initials: "RC",
    title: "Recycling Companies",
    description: "Material recovery",
    iconClass: "bg-success-subtle text-success",
  },
  {
    initials: "SS",
    title: "Eco Sponsors",
    description: "Challenge rewards",
    iconClass: "bg-info-subtle text-info",
  },
  {
    initials: "AC",
    title: "Art Creators",
    description: "Upcycled crafts",
    iconClass: "bg-success-subtle text-success",
  },
  {
    initials: "CL",
    title: "Art Collectors",
    description: "Auction bidders",
    iconClass: "bg-info-subtle text-info",
  },
];

export function PartnersSection(): JSX.Element {
  return (
    <section
      aria-labelledby="partners-heading"
      className="border-y border-border bg-card"
      id="partners"
    >
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <SectionHeading
          description="A place for recycling, sustainability, and creative communities to connect."
          id="partners-heading"
          note="The categories below are illustrative; no current organization or partnership is claimed."
          title="Our Sustainability Partners"
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {partnerCategories.map((partner) => (
            <article
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 shadow-sm sm:p-4"
              key={partner.title}
            >
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-caption font-semibold ${partner.iconClass}`}
              >
                {partner.initials}
              </span>
              <div className="min-w-0">
                <h3 className="text-body font-semibold text-foreground">
                  {partner.title}
                </h3>
                <p className="text-caption text-muted-foreground">
                  {partner.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}