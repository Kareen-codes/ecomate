import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "cn";

type ListRowProps = Readonly<{
  icon: LucideIcon;
  title: string;
  meta?: string;
  trailing?: ReactNode;
  href?: string;
  className?: string;
}>;

export function ListRow({ icon: Icon, title, meta, trailing, href, className }: ListRowProps) {
  const content = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-body font-semibold text-foreground">{title}</span>
        {meta ? <span className="truncate text-caption text-muted-foreground">{meta}</span> : null}
      </span>
      {trailing ? <span className="shrink-0">{trailing}</span> : null}
    </>
  );
  const rowClassName = cn("flex items-center gap-3 border-b border-border p-4", className);

  if (href) {
    return (
      <Link
        className={cn(
          rowClassName,
          "transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        )}
        href={href}
      >
        {content}
      </Link>
    );
  }

  return <div className={rowClassName}>{content}</div>;
}