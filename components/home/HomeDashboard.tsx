import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, Leaf, Target } from "lucide-react";
import type { JSX } from "react";
import { EcoPointsAmount } from "@/components/shared/EcoPointsAmount";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { RotatingHomeTip } from "@/components/home/RotatingHomeTip";

type HomeGuideCategory = Readonly<{
  id: string;
  name: string;
  summary: string;
}>;

type HomeDashboardProps = Readonly<{
  balance: number | null;
  canViewChallenges: boolean;
  categories: readonly HomeGuideCategory[];
  displayName: string | null;
}>;

export function HomeDashboard({
  balance,
  canViewChallenges,
  categories,
  displayName,
}: HomeDashboardProps): JSX.Element {
  return (
    <>
      <PageHeader
        description="Your EcoMate activity, practical recycling tips, and guides in one place."
        title={displayName ? `Hi, ${displayName}` : "Welcome to EcoMate"}
      />

      <section
        aria-label="Your dashboard highlights"
        className={`grid gap-6 ${balance !== null ? "lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]" : ""}`}
      >
        <article className="flex min-h-56 items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:gap-6 md:p-6">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Target aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 space-y-3">
              <div className="space-y-1">
                <span className="inline-flex rounded-full bg-success-subtle px-2.5 py-1 text-caption font-medium text-success">
                  Weekly challenge
                </span>
                <h2 className="text-h3 font-semibold text-foreground">Your next challenge</h2>
              </div>
              <p className="max-w-prose text-body text-muted-foreground">
                Challenge details will appear here when one is available. While you wait, explore
                practical ways to sort everyday materials.
              </p>
              {canViewChallenges ? (
                <Link className={buttonVariants()} href="/challenges">
                  View challenge
                  <ArrowRight aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
          <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted/50 sm:size-32">
            <Image
              alt="A meditating marshmallow character with a leaf sprout"
              className="object-contain p-1"
              fill
              sizes="(max-width: 639px) 96px, 128px"
              src="/meditating.png"
            />
          </div>
        </article>

        {balance !== null ? (
          <Link
            className="group flex min-h-56 cursor-pointer flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5 shadow-xs transition-colors motion-reduce:transition-none hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:p-6"
            href="/wallet"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-body font-semibold text-foreground">EcoPoints Balance</h2>
              <span className="flex size-10 items-center justify-center rounded-full bg-warning-subtle text-warning">
                <Leaf aria-hidden="true" className="size-5" />
              </span>
            </div>
            <span className="inline-flex items-baseline gap-2">
              <EcoPointsAmount amount={balance} size="stat" />
              <span className="font-mono text-stat font-semibold tabular-nums text-foreground">
                EP
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-body font-semibold text-success">
              Open wallet
              <ArrowRight aria-hidden="true" className="size-4 transition-transform motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5" />
            </span>
          </Link>
        ) : null}
      </section>

      <RotatingHomeTip />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]">
        <section className="rounded-xl border border-border bg-card shadow-xs">
          <h2 className="px-4 pt-4 text-h3 font-semibold text-foreground md:px-6 md:pt-6">
            Recent activity
          </h2>
          <div className="px-4 pb-4 md:px-6 md:pb-6">
            <EmptyState
              description="Your logged activities and submissions will appear here."
              icon={ClipboardList}
              title="No activity to show yet"
            />
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-4 shadow-xs md:p-6">
          <header className="flex items-center justify-between gap-3">
            <h2 className="text-h3 font-semibold text-foreground">Guides</h2>
            <Link
              className="cursor-pointer text-body font-semibold text-success underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              href="/guides"
            >
              See all
            </Link>
          </header>

          {categories.length > 0 ? (
            <ul className="mt-3 divide-y divide-border">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    className="group flex cursor-pointer items-start gap-3 rounded-lg px-2 py-3 transition-colors motion-reduce:transition-none hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={`/guides/${category.id}`}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <BookOpen aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body font-semibold text-foreground">
                        {category.name}
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-caption text-muted-foreground">
                        {category.summary}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              description="Guides will appear here when they are ready."
              icon={BookOpen}
              title="No guides available yet"
            />
          )}
        </section>
      </div>
    </>
  );
}