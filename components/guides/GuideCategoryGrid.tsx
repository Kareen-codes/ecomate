import { BookOpen } from "lucide-react";
import type { JSX } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { GuideCategoryCard } from "./GuideCategoryCard";

type GuideCategory = Readonly<{
  id: string;
  name: string;
  summary: string;
}>;

type GuideCategoryGridProps = Readonly<{
  categories: readonly GuideCategory[];
}>;

export function GuideCategoryGrid({ categories }: GuideCategoryGridProps): JSX.Element {
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card shadow-xs">
        <EmptyState
          icon={BookOpen}
          title="No guides available yet"
          description="Guides will appear here when they are ready."
        />
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {categories.map((category) => (
        <li key={category.id}>
          <GuideCategoryCard {...category} />
        </li>
      ))}
    </ul>
  );
}