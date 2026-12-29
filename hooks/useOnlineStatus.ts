"use client";

import { useSyncExternalStore } from "react";

export function subscribeToOnlineStatus(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);

  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function getOnlineStatusSnapshot(): boolean {
  return typeof window === "undefined" || window.navigator.onLine;
}

export function getServerOnlineStatusSnapshot(): boolean {
  return true;
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribeToOnlineStatus,
    getOnlineStatusSnapshot,
    getServerOnlineStatusSnapshot,
  );
}