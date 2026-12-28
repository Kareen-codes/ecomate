import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GuideReader } from "./GuideReader";

describe("GuideReader", () => {
  it("renders the guide sections and activity link for the category UUID", () => {
    const markup = renderToStaticMarkup(
      createElement(GuideReader, {
        categoryId: "6d2d4897-29f1-46c0-a395-50e9a1f2cdb3",
        category: {
          id: "6d2d4897-29f1-46c0-a395-50e9a1f2cdb3",
          name: "Metal",
          summary: "Sort metal containers using local collection guidance.",
        },
        guide: {
          title: "Metal recycling",
          steps: ["Rinse accepted cans.", "Use an e-waste drop-off for batteries."],
          commonMistakes: "Do not put batteries in regular recycling.",
          whatCounts: ["Clean metal cans accepted locally."],
          whatDoesnt: ["Batteries and electronics."],
        },
      }),
    );

    expect(markup).toContain("Metal recycling");
    expect(markup).toContain("Rinse accepted cans.");
    expect(markup).toContain("What counts");
    expect(markup).toContain("Clean metal cans accepted locally.");
    expect(markup).toContain("What doesn’t");
    expect(markup).toContain("Batteries and electronics.");
    expect(markup).toContain("Common mistakes");
    expect(markup).toContain(
      'href="/log?category=6d2d4897-29f1-46c0-a395-50e9a1f2cdb3"',
    );
    expect(markup).not.toContain("mockCategory");
    expect(markup).not.toContain('class="mx-auto flex w-full max-w-[640px]');
  });
});