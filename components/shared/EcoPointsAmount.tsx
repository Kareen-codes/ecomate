import { cn } from "cn";

type EcoPointsAmountProps = Readonly<{
  amount: number;
  size?: "body" | "stat";
  className?: string;
}>;

export function formatEcoPoints(amount: number): string {
  return new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(amount);
}

export function EcoPointsAmount({ amount, size = "body", className }: EcoPointsAmountProps) {
  return (
    <span
      className={cn(
        "font-mono tabular-nums text-foreground",
        size === "stat" ? "text-stat font-semibold" : "text-body-lg font-medium",
        className,
      )}
    >
      {formatEcoPoints(amount)}
    </span>
  );
}