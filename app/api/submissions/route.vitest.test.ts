import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SubmissionCreateInput } from "@/shared/schemas/submissions";

const routeState = vi.hoisted(() => {
  let context: unknown = null;

  return {
    options: new Array<Record<string, unknown>>(),
    get context(): unknown {
      return context;
    },
    set context(value: unknown) {
      context = value;
    },
  };
});
const verifyUploadMock = vi.hoisted(() => vi.fn());
const createMock = vi.hoisted(() => vi.fn());
const listOwnMock = vi.hoisted(() => vi.fn());
const submissionRateLimitMock = vi.hoisted(() => vi.fn());

vi.mock("@/server/lib/http", () => ({
  handle: (options: Record<string, unknown>, action: (context: unknown) => Promise<Response>) => {
    routeState.options.push(options);
    return async () =>
      routeState.context === null
        ? Response.json({ error: "Missing test context" }, { status: 500 })
        : action(routeState.context);
  },
  ok: (data: unknown) => Response.json({ data }),
}));

vi.mock("@/server/lib/rateLimit", () => ({ submissionRateLimit: submissionRateLimitMock }));
vi.mock("@/server/modules/files", () => ({ verifyUpload: verifyUploadMock }));
vi.mock("@/server/modules/submissions", () => ({ create: createMock, listOwn: listOwnMock }));

import { GET, POST } from "./route";

const userId = "user_123";

function makeInput(challengeId?: string): SubmissionCreateInput {
  return {
    categoryId: randomUUID(),
    proofCode: "ABC234",
    photos: [
      { kind: "WIDE", fileId: "wide-file" },
      { kind: "CLOSE_UP", fileId: "close-file" },
    ],
    ...(challengeId ? { challengeId } : {}),
  };
}

function setContext(input: ReturnType<typeof makeInput>, arm: "A" | "B" | "C") {
  routeState.context = { db: {}, user: { id: userId, arm }, body: input };
}

function setListContext(status?: "PENDING" | "APPROVED" | "REJECTED", cursor?: string) {
  routeState.context = {
    db: {},
    user: { id: userId, arm: "C" },
    query: { ...(status ? { status } : {}), ...(cursor ? { cursor } : {}) },
  };
}

async function submitRequest(headers?: HeadersInit): Promise<Response> {
  return POST(
    new Request("https://ecomate.test/api/submissions", {
      method: "POST",
      headers,
    }),
  );
}

describe("POST /api/submissions", () => {
  beforeEach(() => {
    verifyUploadMock.mockReset().mockImplementation(async (fileId: string, { userId: ownerId }: { userId: string }) => ({
      fileId,
      filePath: `/proofs/${ownerId}/${fileId}.jpg`,
      mime: "image/jpeg",
      size: 1024,
    }));
    createMock.mockReset().mockResolvedValue({
      submissionId: randomUUID(),
      status: "PENDING",
      creditedPoints: 12,
    });
    listOwnMock.mockReset().mockResolvedValue({
      entries: [],
      nextCursor: null,
      statusFilters: ["PENDING", "APPROVED", "REJECTED"],
      statusCounts: { all: 0, pending: 0, approved: 0, rejected: 0 },
      hasPending: false,
    });
    routeState.context = null;
  });

  it("requires an onboarded USER with log capability and the user-scoped Arcjet limiter", () => {
    expect(routeState.options[1]).toMatchObject({
      access: "user",
      onboarded: true,
      capability: "log",
      rateLimit: submissionRateLimitMock,
    });
    expect(POST).toBeTypeOf("function");
  });

  it("lists only session-user data with the validated status and cursor filters", async () => {
    setListContext("APPROVED", "Y3Vyc29y");

    await GET(new Request("https://ecomate.test/api/submissions?status=APPROVED&cursor=Y3Vyc29y"));

    expect(routeState.options[0]).toMatchObject({ access: "user", onboarded: true, capability: "log" });
    expect(listOwnMock).toHaveBeenCalledWith(
      expect.any(Object),
      { id: userId, arm: "C" },
      { status: "APPROVED", cursor: "Y3Vyc29y" },
    );
  });

  it("verifies each photo before creating and returns a safe Arm B result", async () => {
    const input = makeInput();
    setContext(input, "B");
    const response = await submitRequest({ "Idempotency-Key": "ignored-by-contract" });
    const body = await response.json();

    expect(verifyUploadMock).toHaveBeenCalledTimes(2);
    expect(verifyUploadMock).toHaveBeenCalledWith("wide-file", { userId });
    expect(verifyUploadMock).toHaveBeenCalledWith("close-file", { userId });
    expect(createMock).toHaveBeenCalledWith(
      expect.any(Object),
      { id: userId, arm: "B" },
      input,
      expect.arrayContaining([
        expect.objectContaining({ kind: "WIDE", fileId: "wide-file", filePath: `/proofs/${userId}/wide-file.jpg` }),
        expect.objectContaining({ kind: "CLOSE_UP", fileId: "close-file", filePath: `/proofs/${userId}/close-file.jpg` }),
      ]),
    );
    expect(body.data).toEqual({
      submissionId: expect.any(String),
      status: "UNREVIEWED",
      creditedPoints: 12,
    });
    expect(body.data).not.toHaveProperty("auditSelected");
    expect(body.data).not.toHaveProperty("arm");
  });

  it.each([
    { arm: "A" as const, expectedStatus: "UNREVIEWED" },
    { arm: "C" as const, expectedStatus: "PENDING" },
  ])("serializes Arm $arm without audit details or unavailable points", async ({ arm, expectedStatus }) => {
    setContext(makeInput(), arm);
    const response = await submitRequest();
    const body = await response.json();

    expect(body.data.status).toBe(expectedStatus);
    expect(body.data).not.toHaveProperty("creditedPoints");
    expect(body.data).not.toHaveProperty("auditSelected");
  });

  it("rejects challenge links before ImageKit verification", async () => {
    setContext(makeInput(randomUUID()), "B");

    await expect(submitRequest()).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(verifyUploadMock).not.toHaveBeenCalled();
    expect(createMock).not.toHaveBeenCalled();
  });

  it("does not persist if either ImageKit verification fails", async () => {
    setContext(makeInput(), "B");
    verifyUploadMock.mockRejectedValueOnce(new Error("invalid upload"));

    await expect(submitRequest()).rejects.toThrow("invalid upload");
    expect(createMock).not.toHaveBeenCalled();
  });
});