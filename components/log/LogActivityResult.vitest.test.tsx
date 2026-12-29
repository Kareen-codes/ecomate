import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LogActivityResult } from "@/components/log/LogActivityResult";

const SUBMISSION_ID = "c4f7fd4d-201c-4c84-9d48-36e5c98697a1";

describe("LogActivityResult", () => {
  it.each([
    ["PENDING", "Pending review", "Your activity is waiting for review."],
    ["UNREVIEWED", "Logged", "Your activity has been logged."],
  ] as const)("shows the %s submission result", (status, label, description) => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityResult, {
        categoryName: "Plastic",
        onLogAnother: vi.fn(),
        result: { submissionId: SUBMISSION_ID, status },
      }),
    );

    expect(markup).toContain(label);
    expect(markup).toContain("Activity logged");
    expect(markup).toContain(description);
    expect(markup).toContain("Log another");
    expect(markup).not.toContain("preview");
    expect(markup).not.toContain("auditSelected");
    expect(markup).not.toContain("Arm A");
  });

  it("shows the credit only when the server returns one", () => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityResult, {
        categoryName: "Plastic",
        onLogAnother: vi.fn(),
        result: { submissionId: SUBMISSION_ID, status: "UNREVIEWED", creditedPoints: 0 },
      }),
    );

    expect(markup).toContain("0 EcoPoints credited to your wallet.");
  });
});