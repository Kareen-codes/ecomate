import { beforeEach, describe, expect, it, vi } from "vitest";

const queryMocks = vi.hoisted(() => ({ useQuery: vi.fn() }));

vi.mock("@tanstack/react-query", () => ({ useQuery: queryMocks.useQuery }));

import { useMe } from "@/hooks/useMe";
import { meQueryKey } from "@/hooks/me/queryKeys";

describe("useMe query caching", () => {
  beforeEach(() => {
    queryMocks.useQuery.mockReset();
  });

  it("keeps profile data fresh briefly across route transitions", () => {
    useMe();

    expect(queryMocks.useQuery).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: meQueryKey, staleTime: 15_000 }),
    );
  });
});