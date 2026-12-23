import Link from "next/link";
import { ArrowRight, FileText, GlassWater, Hammer, Package, Recycle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { JSX } from "react";

type GuideCategoryCardProps = Readonly<{
  id: string;
  name: string;
  summary: string;
}>;

const categoryIcons: Record<string, LucideIcon> = {
  "Paper & Cardboard": FileText,
  Plastic: Package,
  Glass: GlassWater,
  Metal: Hammer,
};

export function GuideCategoryCard({ id, name, summary }: GuideCategoryCardProps): JSX.Element {
  const Icon = categoryIcons[name] ?? Recycle;

  return (
    <Link
      className="group flex h-full cursor-pointer flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors motion-reduce:transition-none hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:p-6"
      href={`/guides/${id}`}
    >
      <div className="flex items-start gap-4">
        <span className="rounded-lg bg-accent p-3 text-accent-foreground">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <div className="space-y-1">
          <h2 className="text-h3 font-semibold text-foreground">{name}</h2>
          <p className="text-body text-muted-foreground">{summary}</p>
        </div>
      </div>
      <span className="mt-auto inline-flex items-center gap-2 text-body font-semibold text-primary">
        Read guide
        <ArrowRight aria-hidden="true" className="size-4 transition-transform motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}