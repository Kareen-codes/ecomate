import type { JSX } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { MockLogResultStatus } from "@/mocks/log";

type LogActivityResultProps = Readonly<{
  categoryName: string;
  onLogAnother: () => void;
  status: MockLogResultStatus;
}>;

export function LogActivityResult({
  categoryName,
  onLogAnother,
  status,
}: LogActivityResultProps): JSX.Element {
  const statusDescription =
    status === "PENDING"
      ? "This activity would appear as pending review."
      : "This activity would appear as logged.";

  return (
    <section
      aria-labelledby="activity-preview-heading"
      className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-xs md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-h3 font-semibold text-foreground" id="activity-preview-heading">
            Activity preview
          </h2>
          <p className="text-body text-muted-foreground">{categoryName}</p>
        </div>
        <StatusBadge kind="submission" value={status} />
      </div>
      <div className="space-y-1 rounded-lg bg-muted p-3">
        <p className="text-body text-secondary-foreground">{statusDescription}</p>
        <p className="text-caption text-secondary-foreground">
          This preview didn’t upload photos or save an activity.
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onLogAnother} size="lg" type="button">
        Log another
      </Button>
    </section>
  );
}