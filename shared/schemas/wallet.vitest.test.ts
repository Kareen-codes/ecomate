import { describe, expect, it } from "vitest";
import { walletApiResponseSchema, walletQuerySchema, walletResponseSchema } from "./wallet";

const validWallet = {
  balance: 80,
  held: 20,
  spendable: 60,
  capRemaining: 15,
  entries: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      type: "EARN",
      deltaBalance: 80,
      deltaHeld: 0,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
  ],
  nextCursor: "MDAwMDAwMDAtMDAwMC00MDAwLTgwMDAtMDAwMDAwMDAwMDAx",
};

describe("wallet response schema", () => {
  it("accepts the wallet summary and safe public ledger entry fields", () => {
    expect(walletResponseSchema.safeParse(validWallet).success).toBe(true);
    expect(walletApiResponseSchema.safeParse({ data: validWallet }).success).toBe(true);
  });

  it("rejects private ledger fields and inconsistent totals", () => {
    expect(
      walletResponseSchema.safeParse({
        ...validWallet,
        entries: [{ ...validWallet.entries[0], idempotencyKey: "private-key", refId: "private-ref" }],
      }).success,
    ).toBe(false);
    expect(walletResponseSchema.safeParse({ ...validWallet, spendable: 80 }).success).toBe(false);
    expect(walletResponseSchema.safeParse({ ...validWallet, held: 81 }).success).toBe(false);
  });

  it("rejects unknown response properties", () => {
    expect(walletApiResponseSchema.safeParse({ data: validWallet, userId: "private-user" }).success).toBe(
      false,
    );
  });
});

describe("wallet query schema", () => {
  it("accepts a missing cursor or bounded opaque cursor", () => {
    expect(walletQuerySchema.safeParse({}).success).toBe(true);
    expect(walletQuerySchema.safeParse({ cursor: "MDAwMDAwMDAwMDAwMDAwMA" }).success).toBe(true);
  });

  it("rejects empty cursors, oversized cursors, and unexpected query fields", () => {
    expect(walletQuerySchema.safeParse({ cursor: "" }).success).toBe(false);
    expect(walletQuerySchema.safeParse({ cursor: "x".repeat(513) }).success).toBe(false);
    expect(walletQuerySchema.safeParse({ cursor: "abc", userId: "other-user" }).success).toBe(false);
  });
});