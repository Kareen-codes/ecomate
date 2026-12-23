import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GuideCategoryGrid } from "./GuideCategoryGrid";

describe("GuideCategoryGrid", () => {
  it("renders linked cards with persisted names and summaries", () => {
    const markup = renderToStaticMarkup(
      createElement(GuideCategoryGrid, {
        categories: [
          {
            id: "plastic-category-id",
            name: "Plastic",
            summary: "Rinse accepted containers and check local collection rules.",
          },
          {
            id: "glass-category-id",
            name: "Glass",
            summary: "Prepare accepted glass packaging safely.",
          },
        ],
      }),
    );

    expect(markup).toContain('href="/guides/plastic-category-id"');
    expect(markup).toContain('href="/guides/glass-category-id"');
    expect(markup).toContain("Rinse accepted containers and check local collection rules.");
    expect(markup).toContain("Prepare accepted glass packaging safely.");
    expect(markup.match(/<svg/g)).toHaveLength(4);
    expect(markup.match(/motion-reduce:transition-none/g)).toHaveLength(4);
    expect(markup.match(/motion-safe:group-hover:translate-x-0\.5/g)).toHaveLength(2);
  });

  it("shows a helpful empty state when no categories are available", () => {
    const markup = renderToStaticMarkup(
      createElement(GuideCategoryGrid, { categories: [] }),
    );

    expect(markup).toContain("No guides available yet");
    expect(markup).toContain("Guides will appear here when they are ready.");
  });
});