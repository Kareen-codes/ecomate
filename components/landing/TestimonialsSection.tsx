import type { JSX } from "react";
import { SectionHeading } from "@/components/landing/SectionHeading";

const testimonials = [
  {
    quote:
      "Sorting bottles at home used to feel pointless. Now my neighborhood competes in weekly challenges and trades recycled crafts.",
    initials: "SC",
    name: "Sample creator",
    role: "Illustrative profile",
    iconClass: "bg-success-subtle text-success",
  },
  {
    quote:
      "The proof code and two-photo check keep challenges honest, and bidding my EcoPoints on a woven tote made from soda caps was genuinely exciting.",
    initials: "SA",
    name: "Sample art collector",
    role: "Illustrative profile",
    iconClass: "bg-info-subtle text-info",
  },
  {
    quote:
      "I joined out of curiosity and stayed for the community clean-up challenges. Seeing our group's weekly impact numbers keeps us motivated.",
    initials: "SM",
    name: "Sample member",
    role: "Illustrative profile",
    iconClass: "bg-success-subtle text-success",
  },
];

export function TestimonialsSection(): JSX.Element {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <SectionHeading
          id="testimonials-heading"
          note="The quotes and profiles below are fictional examples, not verified member testimonials."
          title="What Members Say"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
              key={testimonial.name}
            >
              <blockquote className="font-serif text-body italic leading-relaxed text-foreground">
                “{testimonial.quote}”
              </blockquote>
              <div className="mt-5 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-caption font-semibold ${testimonial.iconClass}`}
                >
                  {testimonial.initials}
                </span>
                <div>
                  <p className="text-body font-semibold text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="text-caption text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}