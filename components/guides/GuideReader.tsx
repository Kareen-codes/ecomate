import Link from "next/link";
import type { JSX } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { getMockLogCategoryIdForGuideName } from "@/mocks/log";
import type { CategoryGuide } from "@/server/modules/education";

type GuideReaderProps = Readonly<{
  categoryId: string;
  category: CategoryGuide["category"];
  guide: CategoryGuide["guide"];
}>;

export function GuideReader({ categoryId, category, guide }: GuideReaderProps): JSX.Element {
  const mockLogCategoryId = getMockLogCategoryIdForGuideName(category.name);

  return (
    <article className="flex w-full max-w-[640px] flex-col gap-6">
      <PageHeader title={guide.title} description={category.name} />
      <section className="rounded-xl border border-border bg-card p-4 shadow-xs md:p-6">
        <section aria-labelledby="guide-steps-heading">
          <h2 className="text-h3 font-semibold text-foreground" id="guide-steps-heading">
            Steps
          </h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-body text-foreground">
            {guide.steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="guide-counts-heading" className="mt-6 border-t border-border pt-6">
          <h2 className="text-h3 font-semibold text-foreground" id="guide-counts-heading">
            What counts
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-body text-foreground">
            {guide.whatCounts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="guide-doesnt-heading" className="mt-6 border-t border-border pt-6">
          <h2 className="text-h3 font-semibold text-foreground" id="guide-doesnt-heading">
            What doesn’t
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-body text-foreground">
            {guide.whatDoesnt.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <aside className="mt-6 rounded-lg bg-muted p-4">
          <h2 className="text-h3 font-semibold text-foreground">Common mistakes</h2>
          <p className="mt-2 text-body text-muted-foreground">{guide.commonMistakes}</p>
        </aside>
      </section>
      <Link
        className={buttonVariants({ size: "lg" })}
        href={`/log?category=${categoryId}${mockLogCategoryId ? `&mockCategory=${mockLogCategoryId}` : ""}`}
      >
        Log this activity
      </Link>
    </article>
  );
}