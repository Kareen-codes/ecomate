import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LogActivityForm } from "@/components/log/LogActivityForm";
import { MOCK_LOG_CATEGORIES } from "@/mocks/log";

vi.mock("@/hooks/useProofUpload", () => ({
  useProofUpload: () => ({
    state: { status: "empty" },
    uploadFile: async () => {},
    retry: () => {},
    reset: () => {},
  }),
}));
vi.mock("@/hooks/useProofCode", () => ({
  useProofCode: () => ({
    code: null,
    secondsRemaining: 0,
    isLoading: true,
    error: null,
    refresh: async () => {},
  }),
}));

describe("LogActivityForm", () => {
  it("renders all mock categories and links to the guide catalog", () => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityForm, {
        categories: MOCK_LOG_CATEGORIES,
        initialCategoryId: "plastic-bottles-pet",
      }),
    );

    expect(markup).toContain('href="/guides"');
    expect(markup).toContain("Read the guide");
    expect(markup).toContain("Plastic bottles (PET)");
    expect(markup).toContain("Generating…");
    expect(markup).not.toContain("K7M2QX");
  });

  it("keeps the requested content order and optional weekly challenge note", () => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityForm, {
        categories: MOCK_LOG_CATEGORIES,
        initialCategoryId: "plastic-bottles-pet",
      }),
    );

    const categoryPosition = markup.indexOf("Activity category");
    const codePosition = markup.indexOf("One-time proof code");
    const wideShotPosition = markup.indexOf("Wide shot");
    const closeUpPosition = markup.indexOf("Close-up");
    const submitPosition = markup.indexOf("Submit activity");

    expect(categoryPosition).toBeLessThan(codePosition);
    expect(codePosition).toBeLessThan(wideShotPosition);
    expect(wideShotPosition).toBeLessThan(closeUpPosition);
    expect(closeUpPosition).toBeLessThan(submitPosition);
    expect(markup).toContain("This will count toward this week&#x27;s challenge once activity submissions are available.");
    expect(markup).not.toContain("Weekly challenge");
    expect(markup).not.toContain('name="templateId"');
    expect(markup).toContain("Photos upload privately.");
    expect(markup).toContain('disabled=""');
  });

  it("does not render a guide link until a category is selected", () => {
    const markup = renderToStaticMarkup(
      createElement(LogActivityForm, {
        categories: MOCK_LOG_CATEGORIES,
        initialCategoryId: null,
      }),
    );

    expect(markup).toContain("Choose an activity category");
    expect(markup).not.toContain("Read the guide");
  });
});