import type { ReactNode } from "react";

type PageHeaderProps = Readonly<{
  title: string;
  description?: string;
  action?: ReactNode;
}>;

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 font-semibold text-foreground text-balance">{title}</h1>
        {description ? <p className="text-body text-muted-foreground text-pretty">{description}</p> : null}
      </div>
      {action ? <div className="mt-3 sm:mt-0">{action}</div> : null}
    </header>
  );
}