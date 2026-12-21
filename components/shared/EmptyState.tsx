import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = Readonly<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}>;

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <Icon aria-hidden="true" className="size-6 text-muted-foreground" />
      <h2 className="text-h3 font-semibold text-foreground">{title}</h2>
      <p className="max-w-prose text-body text-muted-foreground text-pretty">{description}</p>
      {action ? <div className="mt-1">{action}</div> : null}
    </section>
  );
}