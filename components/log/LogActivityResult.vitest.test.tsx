import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LogActivityResult } from "@/components/log/LogActivityResult";

describe("LogActivityResult", () => {
  it.each([
    ["PENDING", "Pending review"],
    ["UNREVIEWED", "Logged"],
  ] as const)("shows the %s preview result", (status, label) => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityResult, {
        categoryName: "Plastic bottles (PET)",
        onLogAnother: vi.fn(),
        status,
      }),
    );

    expect(markup).toContain(label);
    expect(markup).toContain("Activity preview");
    expect(markup).toContain("This preview didn’t upload photos or save an activity.");
    expect(markup).toContain("Log another");
  });
});