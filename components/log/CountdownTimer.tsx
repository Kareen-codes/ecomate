import type { JSX } from "react";
import { Button } from "@/components/ui/button";

const SECONDS_PER_MINUTE = 60;

type CountdownTimerProps = Readonly<{
  secondsRemaining: number;
  isRefreshing: boolean;
  onGetNewCode: () => void;
}>;

export function formatCountdown(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / SECONDS_PER_MINUTE);
  const remainingSeconds = safeSeconds % SECONDS_PER_MINUTE;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function CountdownTimer({
  secondsRemaining,
  isRefreshing,
  onGetNewCode,
}: CountdownTimerProps): JSX.Element {
  const expired = secondsRemaining <= 0;
  return (
    <div className="flex flex-col items-end gap-1">
      <p aria-live="off" className="font-mono text-caption tabular-nums text-secondary-foreground">
        Expires in {formatCountdown(secondsRemaining)}
      </p>
      {expired ? (
        <>
          <p className="text-caption text-muted-foreground" role="status">
            This code has expired.
          </p>
          <Button
            disabled={isRefreshing}
            onClick={onGetNewCode}
            size="sm"
            type="button"
            variant="outline"
          >
            {isRefreshing ? "Getting a new code…" : "Get a new code"}
          </Button>
        </>
      ) : null}
    </div>
  );
}