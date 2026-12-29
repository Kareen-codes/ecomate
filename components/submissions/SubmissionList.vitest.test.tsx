import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SubmissionList } from "@/components/submissions/SubmissionList";

describe("SubmissionList", () => {
  it("shows a filtered empty state without losing the log action", () => {
    const markup = renderToStaticMarkup(
      createElement(SubmissionList, {
        entries: [],
        isFiltered: true,
        hasNextPage: false,
        isFetchingNextPage: false,
        isFetchNextPageError: false,
        onLoadMore: vi.fn(),
      }),
    );

    expect(markup).toContain("No submissions to show");
    expect(markup).toContain("There are no submissions with this status.");
    expect(markup).toContain("Log an activity");
  });

  it("shows a retryable load-more failure", () => {
    const markup = renderToStaticMarkup(
      createElement(SubmissionList, {
        entries: [
          {
            id: "052f78c0-05af-4f20-a2ea-14e5c15f5548",
            categoryName: "Plastic",
            createdAt: "2026-12-24T11:00:00.000Z",
            status: "PENDING",
            contextLabel: null,
            thumbnailUrl: null,
          },
        ],
        isFiltered: true,
        hasNextPage: false,
        isFetchingNextPage: false,
        isFetchNextPageError: true,
        onLoadMore: vi.fn(),
      }),
    );

    expect(markup).toContain("Couldn’t load more submissions. Try again.");
    expect(markup).toContain("Try again");
  });
});