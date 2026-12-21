import Link from "next/link";
import type { JSX } from "react";
import type { LucideIcon } from "lucide-react";
import { BackButton } from "@/components/shared/BackButton";
import { BrandMark } from "@/components/landing/BrandMark";

type RecoveryPageProps = Readonly<{
  description: string;
  icon: LucideIcon;
  label: string;
  tone: "info" | "warning";
  title: string;
}>;

const toneStyles = {
  info: { label: "text-info", surface: "bg-info-subtle text-info" },
  warning: { label: "text-warning", surface: "bg-warning-subtle text-warning" },
} as const;

export function RecoveryPage({
  description,
  icon: Icon,
  label,
  tone,
  title,
}: RecoveryPageProps): JSX.Element {
  const styles = toneStyles[tone];

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
        <Link
          aria-label="EcoMate home"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href="/"
        >
          <BrandMark />
        </Link>
      </header>

      <section className="mx-auto flex w-full max-w-[1120px] flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[560px] flex-col items-center text-center">
          <span className={`flex size-16 items-center justify-center rounded-full border border-border ${styles.surface}`}>
            <Icon aria-hidden="true" className="size-7" />
          </span>
          <p className={`mt-6 text-caption font-semibold ${styles.label}`}>{label}</p>
          <h1 className="mt-2 text-display font-semibold text-foreground text-pretty">{title}</h1>
          <p className="mt-4 max-w-prose text-body-lg text-muted-foreground text-pretty">
            {description}
          </p>
          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            <BackButton />
            <Link
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-body font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="/"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}