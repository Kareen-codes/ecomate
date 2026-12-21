import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorStateProps = Readonly<{
  description: string;
  onRetry: () => void;
}>;

export function ErrorState({ description, onRetry }: ErrorStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-4 py-12 text-center">
      <CircleAlert aria-hidden="true" className="size-6 text-danger" />
      <h2 className="text-h3 font-semibold text-foreground">We couldn’t load this page</h2>
      <p className="max-w-prose text-body text-muted-foreground text-pretty">{description}</p>
      <Button className="mt-1" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </section>
  );
}