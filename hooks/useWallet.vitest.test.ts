import { beforeEach, describe, expect, it, vi } from "vitest";

const queryMocks = vi.hoisted(() => ({
  useInfiniteQuery: vi.fn(),
  member: {
    data: {
      id: "00000000-0000-4000-8000-000000000001",
      role: "USER",
      onboardedAt: "2026-12-23T12:00:00.000Z",
      capabilities: ["wallet"],
    },
    isPending: false,
    isError: false,
  },
}));

vi.mock("@tanstack/react-query", () => ({ useInfiniteQuery: queryMocks.useInfiniteQuery }));
vi.mock("@/hooks/useMe", () => ({ useMe: () => queryMocks.member }));

import { useWallet } from "@/hooks/useWallet";
import { walletQueryKey } from "@/hooks/wallet/queryKeys";

describe("useWallet shared query cache", () => {
  beforeEach(() => {
    queryMocks.useInfiniteQuery.mockReset();
    queryMocks.member.data = {
      id: "00000000-0000-4000-8000-000000000001",
      role: "USER",
      onboardedAt: "2026-12-23T12:00:00.000Z",
      capabilities: ["wallet"],
    };
    queryMocks.member.isPending = false;
    queryMocks.member.isError = false;
  });

  it("uses one user-scoped infinite query key for wallet summary and ledger pages", () => {
    useWallet();

    expect(queryMocks.useInfiniteQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: walletQueryKey(queryMocks.member.data.id),
        initialPageParam: null,
        staleTime: 15_000,
        enabled: true,
      }),
    );

    const options = queryMocks.useInfiniteQuery.mock.calls[0]?.[0] as {
      getNextPageParam: (page: { nextCursor: string | null }) => string | undefined;
    };

    expect(options.getNextPageParam({ nextCursor: "next-page" })).toBe("next-page");
    expect(options.getNextPageParam({ nextCursor: null })).toBeUndefined();
  });

  it("does not fetch wallet data for an arm without wallet capability", () => {
    queryMocks.member.data.capabilities = [];

    useWallet();

    expect(queryMocks.useInfiniteQuery).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false }),
    );
  });

  it("can be disabled by a client surface while retaining the shared query key", () => {
    useWallet(false);

    expect(queryMocks.useInfiniteQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: walletQueryKey(queryMocks.member.data.id),
        enabled: false,
      }),
    );
  });
});