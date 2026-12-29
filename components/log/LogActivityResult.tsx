import type { JSX } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { SubmissionCreateResponse } from "@/shared/schemas/submissions";

type LogActivityResultProps = Readonly<{
  categoryName: string;
  onLogAnother: () => void;
  result: SubmissionCreateResponse;
}>;

export function LogActivityResult({
  categoryName,
  onLogAnother,
  result,
}: LogActivityResultProps): JSX.Element {
  const statusDescription =
    result.status === "PENDING"
      ? "Your activity is waiting for review."
      : "Your activity has been logged.";

  return (
    <section
      aria-labelledby="activity-result-heading"
      className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-h3 font-semibold text-foreground" id="activity-result-heading">
            Activity logged
          </h2>
          <p className="text-body text-muted-foreground">{categoryName}</p>
        </div>
        <StatusBadge kind="submission" value={result.status} />
      </div>
      <div className="space-y-1 rounded-lg bg-muted p-3">
        <p className="text-body text-secondary-foreground">{statusDescription}</p>
        {result.creditedPoints !== undefined ? (
          <p className="text-caption text-secondary-foreground">
            {result.creditedPoints} EcoPoints credited to your wallet.
          </p>
        ) : null}
      </div>
      <Button className="w-full sm:w-auto" onClick={onLogAnother} size="lg" type="button">
        Log another
      </Button>
    </section>
  );
}