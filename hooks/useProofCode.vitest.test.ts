import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchProofCode,
  isRetryableProofCodeError,
  proofCodeErrorMessage,
  proofCodeRetryDelay,
  ProofCodeRequestError,
  requiresSignInForProofCodeError,
  shouldRetryProofCodeRequest,
} from "./useProofCode";

describe("proof-code error copy", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it.each([
    ["UNAUTHENTICATED", "Your sign-in is no longer active. Redirecting you to sign in."],
    ["ONBOARDING_REQUIRED", "Complete onboarding before requesting a proof code."],
    ["FORBIDDEN", "Proof codes are not available for this account."],
    ["VALIDATION_ERROR", "The proof-code request was incomplete. Refresh the page and try again."],
    ["RATE_LIMITED", "You’ve requested proof codes too quickly. Wait a moment, then try again."],
    ["INTERNAL_ERROR", "We couldn’t generate your proof code right now. Check your connection or try again shortly."],
  ])("maps %s to clear recovery guidance", (code, message) => {
    expect(proofCodeErrorMessage(code)).toBe(message);
  });

  it("uses safe fallback copy for unknown error codes", () => {
    expect(proofCodeErrorMessage("UNKNOWN_CODE")).toBe(
      "We couldn’t generate your proof code. Refresh the page and try again.",
    );
  });

  it("retries transient failures at the requested delays and stops after three retries", () => {
    const transientError = new ProofCodeRequestError(null, true, false, "Network unavailable");
    const authError = new ProofCodeRequestError("UNAUTHENTICATED", false, true, "Sign in required");

    expect([0, 1, 2, 3].map(proofCodeRetryDelay)).toEqual([500, 1_000, 2_000, 2_000]);
    expect(isRetryableProofCodeError(transientError)).toBe(true);
    expect(shouldRetryProofCodeRequest(0, transientError)).toBe(true);
    expect(shouldRetryProofCodeRequest(2, transientError)).toBe(true);
    expect(shouldRetryProofCodeRequest(3, transientError)).toBe(false);
    expect(shouldRetryProofCodeRequest(0, authError)).toBe(false);
    expect(requiresSignInForProofCodeError(authError)).toBe(true);
    expect(requiresSignInForProofCodeError(transientError)).toBe(false);
  });

  it("classifies server and unreadable responses as retryable but leaves 401 and 429 alone", async () => {
    const signal = new AbortController().signal;
    const stubResponse = (status: number, body: unknown) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(body === undefined ? "not-json" : JSON.stringify(body), { status }),
        ),
      );
    };

    stubResponse(503, { error: { code: "INTERNAL_ERROR" } });
    await expect(fetchProofCode(signal)).rejects.toMatchObject({ retryable: true, requiresSignIn: false });

    stubResponse(200, {});
    await expect(fetchProofCode(signal)).rejects.toMatchObject({ retryable: true, requiresSignIn: false });

    stubResponse(401, { error: { code: "UNAUTHENTICATED" } });
    await expect(fetchProofCode(signal)).rejects.toMatchObject({ retryable: false, requiresSignIn: true });

    stubResponse(429, { error: { code: "RATE_LIMITED" } });
    await expect(fetchProofCode(signal)).rejects.toMatchObject({ retryable: false, requiresSignIn: false });
  });
});