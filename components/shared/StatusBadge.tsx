import {
  Check,
  CircleCheck,
  CircleSlash,
  CircleX,
  Clock,
  FlaskConical,
  Handshake,
  LoaderCircle,
  Radio,
  Target,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

type StatusStyle = Readonly<{
  label: string;
  className: string;
  icon: LucideIcon;
}>;

type SubmissionStatus = "PENDING" | "APPROVED" | "REJECTED" | "UNREVIEWED";
type ListingStatus =
  | "PENDING_AI"
  | "IN_REVIEW"
  | "ACTIVE"
  | "REJECTED"
  | "EXPIRED"
  | "AWAITING_HANDOVER"
  | "COMPLETED"
  | "FAILED";
type AppealStatus = "OPEN" | "UPHELD" | "DENIED";
type ChallengeStatus = "JOINED" | "COMPLETED";
type StudyPhase = "ACTIVE" | "FOLLOW_UP";

type StatusBadgeProps =
  | Readonly<{ kind: "submission"; value: SubmissionStatus }>
  | Readonly<{ kind: "listing"; value: ListingStatus }>
  | Readonly<{ kind: "appeal"; value: AppealStatus }>
  | Readonly<{ kind: "challenge"; value: ChallengeStatus }>
  | Readonly<{ kind: "study"; value: StudyPhase }>;

const STATUS_STYLES = {
  submission: {
    PENDING: { label: "Pending review", className: "bg-warning-subtle text-warning", icon: Clock },
    APPROVED: { label: "Approved", className: "bg-success-subtle text-success", icon: CircleCheck },
    REJECTED: { label: "Rejected", className: "bg-danger-subtle text-danger", icon: CircleX },
    UNREVIEWED: { label: "Logged", className: "bg-muted text-secondary-foreground", icon: Check },
  },
  listing: {
    PENDING_AI: { label: "Checking photo", className: "bg-info-subtle text-info", icon: LoaderCircle },
    IN_REVIEW: { label: "In review", className: "bg-warning-subtle text-warning", icon: Clock },
    ACTIVE: { label: "Live", className: "bg-success-subtle text-success", icon: Radio },
    REJECTED: { label: "Rejected", className: "bg-danger-subtle text-danger", icon: CircleX },
    EXPIRED: { label: "Ended", className: "bg-muted text-secondary-foreground", icon: CircleSlash },
    AWAITING_HANDOVER: { label: "Awaiting handover", className: "bg-info-subtle text-info", icon: Handshake },
    COMPLETED: { label: "Completed", className: "bg-success-subtle text-success", icon: CircleCheck },
    FAILED: { label: "Not completed", className: "bg-danger-subtle text-danger", icon: CircleX },
  },
  appeal: {
    OPEN: { label: "Appeal open", className: "bg-warning-subtle text-warning", icon: Clock },
    UPHELD: { label: "Appeal upheld", className: "bg-success-subtle text-success", icon: CircleCheck },
    DENIED: { label: "Appeal denied", className: "bg-danger-subtle text-danger", icon: CircleX },
  },
  challenge: {
    JOINED: { label: "In progress", className: "bg-info-subtle text-info", icon: Target },
    COMPLETED: { label: "Completed", className: "bg-success-subtle text-success", icon: CircleCheck },
  },
  study: {
    ACTIVE: { label: "Active", className: "bg-info-subtle text-info", icon: FlaskConical },
    FOLLOW_UP: { label: "Follow-up", className: "bg-info-subtle text-info", icon: FlaskConical },
  },
} satisfies {
  submission: Record<SubmissionStatus, StatusStyle>;
  listing: Record<ListingStatus, StatusStyle>;
  appeal: Record<AppealStatus, StatusStyle>;
  challenge: Record<ChallengeStatus, StatusStyle>;
  study: Record<StudyPhase, StatusStyle>;
};

function getStatusStyle(status: StatusBadgeProps): StatusStyle {
  switch (status.kind) {
    case "submission":
      return STATUS_STYLES.submission[status.value];
    case "listing":
      return STATUS_STYLES.listing[status.value];
    case "appeal":
      return STATUS_STYLES.appeal[status.value];
    case "challenge":
      return STATUS_STYLES.challenge[status.value];
    case "study":
      return STATUS_STYLES.study[status.value];
  }
}

export function StatusBadge({ className, ...status }: StatusBadgeProps & { className?: string }) {
  const { label, icon: Icon, className: statusClassName } = getStatusStyle(status);

  return (
    <span
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-caption font-medium",
        statusClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3" />
      {label}
    </span>
  );
}