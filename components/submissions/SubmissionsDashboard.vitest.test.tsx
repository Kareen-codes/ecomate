import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SubmissionsDashboard } from "@/components/submissions/SubmissionsDashboard";

const queryState = vi.hoisted(() => ({
  data: null as unknown,
  isPending: false,
  isError: false,
  isFetchingNextPage: false,
  isFetchNextPageError: false,
  hasNextPage: false,
  refetch: vi.fn(),
  fetchNextPage: vi.fn(),
}));

const userState = vi.hoisted(() => ({
  data: {
    id: "f1e4d21c-c7cc-47c2-9c31-180c7b10ff3a",
    role: "USER",
    onboardedAt: "2026-12-01T00:00:00.000Z",
    capabilities: ["log", "wallet"],
  },
  isPending: false,
  isError: false,
}));

vi.mock("@/hooks/useMe", () => ({ useMe: () => userState }));
vi.mock("@/hooks/useSubmissions", () => ({ useSubmissions: () => queryState }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ getQueriesData: () => [] }) }));

function renderDashboard(): string {
  return renderToStaticMarkup(createElement(SubmissionsDashboard));
}

describe("SubmissionsDashboard", () => {
  beforeEach(() => {
    queryState.data = null;
    queryState.isPending = false;
    queryState.isError = false;
    queryState.isFetchingNextPage = false;
    queryState.isFetchNextPageError = false;
    queryState.hasNextPage = false;
    queryState.refetch.mockReset();
    queryState.fetchNextPage.mockReset();
  });

  it("shows C status tabs and per-status counts with safe row content", () => {
    queryState.data = {
      pages: [
        {
          entries: [
            {
              id: "052f78c0-05af-4f20-a2ea-14e5c15f5548",
              categoryName: "Plastic",
              createdAt: "2026-12-24T11:00:00.000Z",
              status: "REJECTED",
              contextLabel: "Weekly personal challenge",
              thumbnailUrl: null,
              rejectionGuidance: "Write the code on paper and keep it readable in the close-up photo.",
              creditedPoints: 0,
            },
          ],
          nextCursor: null,
          statusFilters: ["PENDING", "APPROVED", "REJECTED"],
          statusCounts: { all: 6, pending: 1, approved: 4, rejected: 1 },
          hasPending: true,
        },
      ],
      pageParams: [""],
    };
    const markup = renderDashboard();

    expect(markup).toContain("My submissions");
    expect(markup).toContain("All (6)");
    expect(markup).toContain("Pending (1)");
    expect(markup).toContain("Approved (4)");
    expect(markup).toContain("Rejected (1)");
    expect(markup).toContain("Write the code on paper");
    expect(markup).toContain("Log activity");
    expect(markup).not.toContain("auditSelected");
    expect(markup).not.toContain("Arm C");
  });

  it("shows A/B entries as Logged without status tabs or review details", () => {
    queryState.data = {
      pages: [
        {
          entries: [
            {
              id: "052f78c0-05af-4f20-a2ea-14e5c15f5548",
              categoryName: "Plastic",
              createdAt: "2026-12-24T11:00:00.000Z",
              status: "UNREVIEWED",
              contextLabel: null,
              thumbnailUrl: null,
              creditedPoints: 0,
            },
          ],
          nextCursor: null,
          statusFilters: [],
          statusCounts: null,
          hasPending: false,
        },
      ],
      pageParams: [""],
    };
    const markup = renderDashboard();

    expect(markup).toContain("Logged");
    expect(markup).not.toContain("Pending (");
    expect(markup).not.toContain("Approved (");
    expect(markup).not.toContain("Rejected (");
    expect(markup).not.toContain("auditSelected");
    expect(markup).not.toContain("Arm A");
  });

  it("shows retry guidance when the first page cannot load", () => {
    queryState.isError = true;
    const markup = renderDashboard();

    expect(markup).toContain("Your submissions couldn’t be loaded.");
    expect(markup).toContain("Try again");
  });

  it("shows the empty-state action when no submissions exist", () => {
    queryState.data = {
      pages: [
        {
          entries: [],
          nextCursor: null,
          statusFilters: [],
          statusCounts: null,
          hasPending: false,
        },
      ],
      pageParams: [""],
    };
    const markup = renderDashboard();

    expect(markup).toContain("No submissions yet");
    expect(markup).toContain("Your logged eco-actions will appear here.");
    expect(markup).toContain("Log an activity");
  });
});