import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WalletResponse } from "@/shared/schemas/wallet";
import { useWallet } from "@/hooks/useWallet";

const queryMocks = vi.hoisted(() => ({ useWallet: vi.fn() }));

vi.mock("@/hooks/useWallet", () => ({ useWallet: queryMocks.useWallet }));

import { WalletDashboard } from "@/components/wallet/WalletDashboard";

const walletData: WalletResponse = {
  balance: 80,
  held: 20,
  spendable: 60,
  capRemaining: 40,
  entries: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      type: "EARN",
      deltaBalance: 0,
      deltaHeld: 0,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      type: "HOLD",
      deltaBalance: 0,
      deltaHeld: 20,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      type: "EARN",
      deltaBalance: 12,
      deltaHeld: 0,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
    {
      id: "00000000-0000-4000-8000-000000000004",
      type: "SPEND",
      deltaBalance: -8,
      deltaHeld: 0,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
    {
      id: "00000000-0000-4000-8000-000000000005",
      type: "RELEASE",
      deltaBalance: 0,
      deltaHeld: -20,
      createdAt: "2026-12-23T12:00:00.000Z",
    },
  ],
  nextCursor: "cGFnZQ",
};

function walletResult(
  options: Readonly<{
    data?: WalletResponse;
    isPending?: boolean;
    isError?: boolean;
    hasNextPage?: boolean;
    isFetchingNextPage?: boolean;
    isFetchNextPageError?: boolean;
  }> = {},
): ReturnType<typeof useWallet> {
  return {
    data: options.data ? { pages: [options.data], pageParams: [null] } : undefined,
    isPending: options.isPending ?? false,
    isError: options.isError ?? false,
    hasNextPage: options.hasNextPage ?? false,
    isFetchingNextPage: options.isFetchingNextPage ?? false,
    isFetchNextPageError: options.isFetchNextPageError ?? false,
    refetch: vi.fn(),
    fetchNextPage: vi.fn(),
  } as unknown as ReturnType<typeof useWallet>;
}

function renderWallet(): string {
  return renderToStaticMarkup(createElement(WalletDashboard));
}

describe("WalletDashboard", () => {
  beforeEach(() => {
    queryMocks.useWallet.mockReset();
  });

  it("keeps the spendable balance, daily cap, and divided ledger in the prescribed order", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({ data: walletData }));

    const markup = renderWallet();

    expect(markup.indexOf("Spendable balance")).toBeLessThan(markup.indexOf("Daily earnings"));
    expect(markup.indexOf("Daily earnings")).toBeLessThan(markup.indexOf("EcoPoints activity"));
    expect(markup).toContain("60");
    expect(markup).toContain("Held for active auction bids");
    expect(markup).toContain("released if you’re outbid or settled when the auction closes");
    expect(markup).toContain("60 / 100 EcoPoints today");
    expect(markup).toContain("0 EcoPoints");
    expect(markup).toContain("+20 held");
    expect(markup).toContain("+12");
    expect(markup).toContain("−8");
    expect(markup).toContain("−20 held");
  });

  it("renders the documented empty state when the ledger has no entries", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({ data: { ...walletData, entries: [], nextCursor: null } }));

    const markup = renderWallet();

    expect(markup).toContain("No EcoPoints yet");
    expect(markup).toContain("Log an activity to earn some.");
  });

  it("shows a wallet-shaped skeleton while data is loading", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({ isPending: true }));

    const markup = renderWallet();

    expect(markup).toContain('aria-label="Loading wallet"');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('data-slot="skeleton"');
  });

  it("shows a retryable error state when the wallet request fails", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({ isError: true }));

    const markup = renderWallet();

    expect(markup).toContain("Your wallet balance and transactions couldn’t be loaded.");
    expect(markup).toContain("Try again");
  });

  it("offers load-more and retry states without replacing the existing ledger", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({
      data: walletData,
      hasNextPage: true,
      isFetchNextPageError: true,
    }));

    const markup = renderWallet();

    expect(markup).toContain("Couldn’t load more transactions. Try again.");
    expect(markup).toContain("Try again");
    expect(markup).toContain("EcoPoints earned");
  });

  it("disables the load-more action while another page is being fetched", () => {
    queryMocks.useWallet.mockReturnValue(walletResult({
      data: walletData,
      hasNextPage: true,
      isFetchingNextPage: true,
    }));

    const markup = renderWallet();

    expect(markup).toContain("Loading more");
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain("disabled");
  });
});