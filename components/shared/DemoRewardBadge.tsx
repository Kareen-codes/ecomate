import { CircleAlert } from "lucide-react";

export function DemoRewardBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning-subtle px-2 py-1 text-caption font-medium text-warning">
      <CircleAlert aria-hidden="true" className="size-3" />
      Demo reward: no real value
    </span>
  );
}