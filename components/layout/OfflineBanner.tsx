"use client";

import { CloudOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="flex items-center justify-center gap-2 border-b border-warning/20 bg-warning-subtle px-4 py-2 text-caption font-medium text-warning"
      role="status"
    >
      <CloudOff aria-hidden="true" className="size-4 shrink-0" />
      <span>You’re offline. Reconnect to load pages and save changes.</span>
    </div>
  );
}