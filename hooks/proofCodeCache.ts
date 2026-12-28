import { proofCodeApiResponseSchema, type ProofCode } from "@/shared/schemas/proofCodes";

type ProofCodeStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type ProofCodeCacheSnapshot = Readonly<{
  checked: boolean;
  code: ProofCode | null;
}>;

const STORAGE_KEY_PREFIX = "ecomate:proof-code:";
const SERVER_SNAPSHOT: ProofCodeCacheSnapshot = Object.freeze({ checked: false, code: null });
const snapshots = new Map<string, ProofCodeCacheSnapshot>();
const listeners = new Map<string, Set<() => void>>();

export const proofCodeQueryKey = (userId: string) => ["proof-code", userId] as const;

function proofCodeStorageKey(userId: string): string {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

function updateSnapshot(userId: string, code: ProofCode | null): void {
  const currentSnapshot = snapshots.get(userId);

  if (currentSnapshot?.checked && currentSnapshot.code === code) {
    return;
  }

  snapshots.set(userId, Object.freeze({ checked: true, code }));
  listeners.get(userId)?.forEach((listener) => listener());
}

export function getProofCodeCacheSnapshot(userId: string): ProofCodeCacheSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  const cachedSnapshot = snapshots.get(userId);

  if (cachedSnapshot) {
    return cachedSnapshot;
  }

  const snapshot = Object.freeze({ checked: true, code: readProofCodeCache(userId) });
  snapshots.set(userId, snapshot);
  return snapshot;
}

export function getServerProofCodeCacheSnapshot(): ProofCodeCacheSnapshot {
  return SERVER_SNAPSHOT;
}

export function subscribeToProofCodeCache(userId: string, listener: () => void): () => void {
  const userListeners = listeners.get(userId) ?? new Set<() => void>();
  userListeners.add(listener);
  listeners.set(userId, userListeners);

  return () => {
    userListeners.delete(listener);

    if (userListeners.size === 0) {
      listeners.delete(userId);
    }
  };
}

function getStorage(storage?: ProofCodeStorage): ProofCodeStorage | null {
  if (storage) {
    return storage;
  }

  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function isProofCodeActive(
  proofCode: ProofCode | null | undefined,
  now: number = Date.now(),
): proofCode is ProofCode {
  return Boolean(proofCode && Date.parse(proofCode.expiresAt) > now);
}

export function proofCodeFreshTime(
  proofCode: ProofCode | null | undefined,
  now: number = Date.now(),
): number {
  return proofCode ? Math.max(0, Date.parse(proofCode.expiresAt) - now) : 0;
}

export function readProofCodeCache(
  userId: string,
  storage?: ProofCodeStorage,
  now: number = Date.now(),
): ProofCode | null {
  const target = getStorage(storage);

  if (!target) {
    return null;
  }

  const key = proofCodeStorageKey(userId);

  try {
    const raw = target.getItem(key);

    if (!raw) {
      return null;
    }

    const parsed = proofCodeApiResponseSchema.safeParse({ data: JSON.parse(raw) });

    if (!parsed.success || !isProofCodeActive(parsed.data.data, now)) {
      target.removeItem(key);
      return null;
    }

    return parsed.data.data;
  } catch {
    try {
      target.removeItem(key);
    } catch {
      return null;
    }

    return null;
  }
}

export function writeProofCodeCache(
  userId: string,
  proofCode: ProofCode,
  storage?: ProofCodeStorage,
  now: number = Date.now(),
): void {
  const target = getStorage(storage);
  const parsed = proofCodeApiResponseSchema.safeParse({ data: proofCode });

  if (!parsed.success || !isProofCodeActive(parsed.data.data, now)) {
    clearProofCodeCache(userId, target ?? undefined);
    return;
  }

  if (target) {
    try {
      target.setItem(proofCodeStorageKey(userId), JSON.stringify(parsed.data.data));
    } catch {
      updateSnapshot(userId, parsed.data.data);
      return;
    }
  }

  updateSnapshot(userId, parsed.data.data);
}

export function clearProofCodeCache(userId: string, storage?: ProofCodeStorage): void {
  const target = getStorage(storage);

  if (target) {
    try {
      target.removeItem(proofCodeStorageKey(userId));
    } catch {
      updateSnapshot(userId, null);
      return;
    }
  }

  updateSnapshot(userId, null);
}