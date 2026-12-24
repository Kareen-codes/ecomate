import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminSummary } from "@/shared/schemas/admin";
import type { MeResponse } from "@/shared/schemas/me";
import { useAdminSummary } from "@/hooks/useAdminSummary";
import { useMe } from "@/hooks/useMe";
import { AdminShell } from "@/components/admin/AdminShell";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { Leaf } from "lucide-react";

const queryMocks = vi.hoisted(() => ({
  useAdminSummary: vi.fn(),
  useMe: vi.fn(),
}));

vi.mock("@/hooks/useAdminSummary", () => ({ useAdminSummary: queryMocks.useAdminSummary }));
vi.mock("@/hooks/useMe", () => ({ useMe: queryMocks.useMe }));
vi.mock("@/hooks/useSessionStart", () => ({ useSessionStart: vi.fn() }));

vi.mock("@clerk/nextjs", async () => {
  const { createElement } = await import("react");

  return {
    SignOutButton: ({ children }: { children: ReactNode }) =>
      createElement("div", null, children),
    UserButton: () => createElement("span", { "aria-label": "Account menu" }),
  };
});

vi.mock("next/link", async () => {
  const { createElement } = await import("react");

  return {
    default: ({ href, ...props }: ComponentProps<"a"> & { href: string }) =>
      createElement("a", { href, ...props }),
  };
});

vi.mock("next/navigation", () => ({ usePathname: () => "/home" }));

vi.mock("@/components/ui/sheet", async () => {
  const { createElement, Fragment } = await import("react");

  return {
    Sheet: ({ open, children }: { open: boolean; children: ReactNode }) =>
      open ? createElement(Fragment, null, children) : null,
    SheetContent: ({ children }: { children: ReactNode }) =>
      createElement("div", null, children),
    SheetHeader: ({ children }: { children: ReactNode }) =>
      createElement("div", null, children),
    SheetTitle: ({ children }: { children: ReactNode }) =>
      createElement("h2", null, children),
  };
});

const userProfile: MeResponse = {
  id: "00000000-0000-4000-8000-000000000001",
  displayName: "EcoMate member",
  role: "USER",
  arm: "A",
  balance: 125,
  onboardedAt: "2026-12-17T00:00:00.000Z",
  phase: "ACTIVE",
  capabilities: ["log", "challenges", "auction", "wallet", "rewards"],
  pseudonym: "abcdef123456",
  unreadCount: 3,
  dueSurvey: null,
};

const adminProfile: MeResponse = {
  ...userProfile,
  role: "ADMIN",
  capabilities: [],
};

const adminSummary: AdminSummary = {
  reviewPendingCount: 4,
  auditPendingCount: 2,
  openAppealCount: 1,
  challengeCount: 3,
  sponsorCount: 2,
  usersPerArm: { A: 1, B: 2, C: 0 },
  onboardedUserCount: 2,
  surveyResponsesPerPhase: { BASELINE: 2, END: 0, FOLLOW_UP: 0 },
  eventsPerArm: { A: 2, B: 3, C: 0 },
  phase: "ACTIVE",
  openSurvey: null,
};

function meResult(
  data: MeResponse | undefined,
  state: "success" | "pending" | "error" = "success",
): ReturnType<typeof useMe> {
  return {
    data,
    isPending: state === "pending",
    isError: state === "error",
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useMe>;
}

function summaryResult(
  data: AdminSummary | undefined,
  state: "success" | "pending" | "error" = "success",
): ReturnType<typeof useAdminSummary> {
  return {
    data,
    isPending: state === "pending",
    isError: state === "error",
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useAdminSummary>;
}

function renderMarkup(element: ReactNode): string {
  return renderToStaticMarkup(createElement("div", null, element));
}

describe("responsive application shells", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the USER navigation from capabilities with mobile overflow and desktop sidebar", () => {
    vi.mocked(useMe).mockReturnValue(meResult(userProfile));

    const markup = renderMarkup(
      createElement(
        AppShell,
        null,
        createElement(EmptyState, {
          icon: Leaf,
          title: "No activity yet",
          description: "Your activity will appear here as you begin.",
        }),
      ),
    );

    expect(markup).toContain("No activity yet");
    expect(markup).toContain('href="/challenges"');
    expect(markup).toContain('href="/wallet"');
    expect(markup).toContain("More navigation");
    expect(markup).toContain("3");
    expect(markup).toContain("125");
    expect(markup).toContain("EP");
    expect(markup).toContain("bg-warning-subtle text-warning");
    expect(markup).not.toContain("EcoPoints</span>");
    expect(markup).toContain("Log out");
    expect(markup).toContain("overflow-y-auto");
    expect(markup).toContain("shrink-0");
    expect(markup).toContain(
      'href="/wallet" class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-accent',
    );
    expect(markup).toContain("cursor-pointer");
    expect(markup).toContain("lg:flex");
    expect(markup).toContain("lg:hidden");
    expect(markup).toContain("lg:pl-60");
    expect(markup).toContain("w-60");
    expect(markup).toContain("pb-24");
  });

  it("keeps USER page content rendered across loading, failure, and client role-mismatch states", () => {
    vi.mocked(useMe).mockReturnValue(meResult(undefined, "pending"));
    const loadingMarkup = renderMarkup(createElement(AppShell, null, "Protected content"));
    expect(loadingMarkup).toContain('aria-busy="true"');
    expect(loadingMarkup).toContain("Protected content");

    vi.mocked(useMe).mockReturnValue(meResult(undefined, "error"));
    const errorMarkup = renderMarkup(createElement(AppShell, null, "Protected content"));
    expect(errorMarkup).toContain("Reload the page to try loading your account again.");
    expect(errorMarkup).toContain("Protected content");

    vi.mocked(useMe).mockReturnValue(meResult(adminProfile));
    const wrongRoleMarkup = renderMarkup(
      createElement(AppShell, null, "Protected content"),
    );
    expect(wrongRoleMarkup).toContain("Open the area available to your account");
    expect(wrongRoleMarkup).toContain("Protected content");
  });

  it("renders ADMIN operations and summary badges with desktop and mobile navigation", () => {
    vi.mocked(useMe).mockReturnValue(meResult(adminProfile));
    vi.mocked(useAdminSummary).mockReturnValue(summaryResult(adminSummary));

    const markup = renderMarkup(
      createElement(AdminShell, null, "Admin page content"),
    );

    expect(markup).toContain("Admin page content");
    expect(markup).toContain("Review queue");
    expect(markup).toContain("Appeals");
    expect(markup).toContain("Challenges");
    expect(markup).toContain("Study and export");
    expect(markup).toContain('aria-label="6 pending"');
    expect(markup).toContain('aria-label="1 pending"');
    expect(markup).toContain("cursor-pointer");
    expect(markup).toContain("Open admin navigation");
    expect(markup).toContain("lg:flex");
    expect(markup).toContain("lg:hidden");
    expect(markup).toContain("lg:pl-60");
    expect(markup).toContain("w-60");
  });

  it("keeps ADMIN page content rendered across loading, failure, and client role-mismatch states", () => {
    vi.mocked(useMe).mockReturnValue(meResult(adminProfile));
    vi.mocked(useAdminSummary).mockReturnValue(summaryResult(undefined, "pending"));
    const loadingMarkup = renderMarkup(createElement(AdminShell, null, "Admin content"));
    expect(loadingMarkup).toContain('aria-busy="true"');
    expect(loadingMarkup).toContain('data-slot="skeleton"');
    expect(loadingMarkup).toContain("Admin content");

    vi.mocked(useAdminSummary).mockReturnValue(summaryResult(undefined, "error"));
    const errorMarkup = renderMarkup(createElement(AdminShell, null, "Admin content"));
    expect(errorMarkup).toContain("Reload the page to try loading the admin workspace again.");
    expect(errorMarkup).toContain("Admin content");

    vi.mocked(useMe).mockReturnValue(meResult(userProfile));
    vi.mocked(useAdminSummary).mockReturnValue(summaryResult(adminSummary));
    const wrongRoleMarkup = renderMarkup(
      createElement(AdminShell, null, "Admin content"),
    );
    expect(wrongRoleMarkup).toContain("Open the area available to your account");
    expect(wrongRoleMarkup).toContain("Admin content");
  });
});