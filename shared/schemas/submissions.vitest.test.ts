import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  submissionCreateInputSchema,
  submissionCreateResponseSchema,
  submissionListQuerySchema,
  submissionListResponseSchema,
} from "./submissions";

function validInput() {
  return {
    categoryId: randomUUID(),
    proofCode: "ABC234",
    photos: [
      { kind: "WIDE", fileId: "wide-file-id" },
      { kind: "CLOSE_UP", fileId: "close-file-id" },
    ],
  };
}

describe("submission create schemas", () => {
  it("accepts required photos in either order and optional UUID fields", () => {
    const input = validInput();

    expect(
      submissionCreateInputSchema.parse({
        ...input,
        photos: [...input.photos].reverse(),
        templateId: randomUUID(),
        challengeId: randomUUID(),
        note: "  Collected household plastic  ",
      }),
    ).toMatchObject({ note: "Collected household plastic" });
  });

  it.each([
    { name: "missing photo", modify: (input: ReturnType<typeof validInput>) => ({ ...input, photos: input.photos.slice(0, 1) }) },
    {
      name: "duplicate photo kind",
      modify: (input: ReturnType<typeof validInput>) => ({
        ...input,
        photos: [input.photos[0], { ...input.photos[1], kind: "WIDE" }],
      }),
    },
    {
      name: "duplicate file ID",
      modify: (input: ReturnType<typeof validInput>) => ({
        ...input,
        photos: [input.photos[0], { ...input.photos[1], fileId: input.photos[0].fileId }],
      }),
    },
    {
      name: "invalid category UUID",
      modify: (input: ReturnType<typeof validInput>) => ({ ...input, categoryId: "category" }),
    },
    {
      name: "oversized note",
      modify: (input: ReturnType<typeof validInput>) => ({ ...input, note: "x".repeat(501) }),
    },
    {
      name: "unknown request field",
      modify: (input: ReturnType<typeof validInput>) => ({ ...input, auditSelected: true }),
    },
  ])("rejects $name", ({ modify }) => {
    expect(submissionCreateInputSchema.safeParse(modify(validInput())).success).toBe(false);
  });

  it("accepts only participant-safe response fields", () => {
    const submissionId = randomUUID();

    expect(
      submissionCreateResponseSchema.parse({
        submissionId,
        status: "UNREVIEWED",
        creditedPoints: 0,
      }),
    ).toEqual({ submissionId, status: "UNREVIEWED", creditedPoints: 0 });
    expect(
      submissionCreateResponseSchema.safeParse({
        submissionId,
        status: "PENDING",
        auditSelected: true,
      }).success,
    ).toBe(false);
    expect(
      submissionCreateResponseSchema.safeParse({ submissionId, status: "APPROVED" }).success,
    ).toBe(false);
  });

  it("accepts only supported list filters and opaque cursors", () => {
    expect(submissionListQuerySchema.parse({ status: "APPROVED", cursor: "Y3Vyc29y" })).toEqual({
      status: "APPROVED",
      cursor: "Y3Vyc29y",
    });
    expect(submissionListQuerySchema.safeParse({ status: "UNREVIEWED" }).success).toBe(false);
    expect(submissionListQuerySchema.safeParse({ cursor: "" }).success).toBe(false);
    expect(submissionListQuerySchema.safeParse({ userId: randomUUID() }).success).toBe(false);
  });

  it("rejects audit fields and raw reason codes in list responses", () => {
    const entry = {
      id: randomUUID(),
      categoryName: "Plastic",
      createdAt: new Date().toISOString(),
      status: "UNREVIEWED",
      contextLabel: null,
      thumbnailUrl: null,
      rejectionGuidance: undefined,
      auditSelected: true,
    };

    expect(
      submissionListResponseSchema.safeParse({
        entries: [entry],
        nextCursor: null,
        statusFilters: [],
        statusCounts: null,
        hasPending: false,
      }).success,
    ).toBe(false);
    expect(
      submissionListResponseSchema.safeParse({
        entries: [{ ...entry, auditSelected: undefined, reasonCode: "CODE_NOT_VISIBLE" }],
        nextCursor: null,
        statusFilters: [],
        statusCounts: null,
        hasPending: false,
      }).success,
    ).toBe(false);
  });
});