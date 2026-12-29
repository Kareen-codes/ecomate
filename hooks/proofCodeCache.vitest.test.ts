import { describe, expect, it } from "vitest";
import {
  clearProofCodeCache,
  proofCodeFreshTime,
  readProofCodeCache,
  writeProofCodeCache,
} from "./proofCodeCache";

const USER_ID = "7b7f4b1b-9d8a-4b2d-8f21-8f6f7a10a801";
const OTHER_USER_ID = "55b8c5d6-7a73-4c44-82b4-9f6211d2c026";
const NOW = Date.parse("2026-12-28T20:00:00.000Z");
const PROOF_CODE = { code: "ABC234", expiresAt: "2026-12-28T20:20:00.000Z" };

function createStorage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  const values = new Map<string, string>();

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

describe("proof-code browser cache", () => {
  it("restores an unexpired code for its owner without changing its expiry", () => {
    const storage = createStorage();
    writeProofCodeCache(USER_ID, PROOF_CODE, storage, NOW);

    expect(readProofCodeCache(USER_ID, storage, NOW)).toEqual(PROOF_CODE);
    expect(readProofCodeCache(USER_ID, storage, Date.parse(PROOF_CODE.expiresAt))).toBeNull();
  });

  it("does not expose one user's cached code to another user", () => {
    const storage = createStorage();
    writeProofCodeCache(USER_ID, PROOF_CODE, storage, NOW);

    expect(readProofCodeCache(OTHER_USER_ID, storage, NOW)).toBeNull();
    expect(readProofCodeCache(USER_ID, storage, NOW)).toEqual(PROOF_CODE);
  });

  it("uses the original expiry as the remaining cache freshness", () => {
    expect(proofCodeFreshTime(PROOF_CODE, NOW)).toBe(20 * 60 * 1_000);
    expect(proofCodeFreshTime(PROOF_CODE, Date.parse(PROOF_CODE.expiresAt))).toBe(0);
  });

  it("removes expired or malformed cached values", () => {
    const storage = createStorage();
    writeProofCodeCache(USER_ID, PROOF_CODE, storage, NOW);

    expect(readProofCodeCache(USER_ID, storage, Date.parse(PROOF_CODE.expiresAt))).toBeNull();
    writeProofCodeCache(USER_ID, PROOF_CODE, storage, NOW);
    storage.setItem(`ecomate:proof-code:${USER_ID}`, "not-json");

    expect(readProofCodeCache(USER_ID, storage, NOW)).toBeNull();
    expect(storage.getItem(`ecomate:proof-code:${USER_ID}`)).toBeNull();
  });

  it("clears a consumed code from only that user's cache", () => {
    const storage = createStorage();
    writeProofCodeCache(USER_ID, PROOF_CODE, storage, NOW);
    writeProofCodeCache(OTHER_USER_ID, PROOF_CODE, storage, NOW);

    clearProofCodeCache(USER_ID, storage);

    expect(readProofCodeCache(USER_ID, storage, NOW)).toBeNull();
    expect(readProofCodeCache(OTHER_USER_ID, storage, NOW)).toEqual(PROOF_CODE);
  });
});