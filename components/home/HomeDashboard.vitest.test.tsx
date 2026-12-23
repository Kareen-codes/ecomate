import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeDashboard } from "./HomeDashboard";

describe("HomeDashboard", () => {
  it("renders real balance and challenge links only when those capabilities are present", () => {
    const markup = renderToStaticMarkup(
      createElement(HomeDashboard, {
        balance: 120,
        canViewChallenges: true,
        categories: [],
        displayName: "Adebayo O.",
      }),
    );

    expect(markup).toContain("Hi, Adebayo O.");
    expect(markup).toContain('href="/wallet"');
    expect(markup).toContain("120");
    expect(markup).toContain("EP");
    expect(markup).toContain("EcoPoints Balance");
    expect(markup).toContain('href="/challenges"');
    expect(markup).toContain("View challenge");
    expect(markup).toContain("A meditating marshmallow character with a leaf sprout");
    expect(markup).toContain("Today&#x27;s tip");
    expect(markup).toContain("No activity to show yet");
  });

  it("hides EcoPoints and challenge links for members without those capabilities", () => {
    const markup = renderToStaticMarkup(
      createElement(HomeDashboard, {
        balance: null,
        canViewChallenges: false,
        categories: [],
        displayName: null,
      }),
    );

    expect(markup).toContain("Welcome to EcoMate");
    expect(markup).not.toContain("EcoPoints balance");
    expect(markup).not.toContain('href="/wallet"');
    expect(markup).not.toContain('href="/challenges"');
    expect(markup).toContain("No guides available yet");
  });

  it("links the guide strip to persisted category ids and summaries", () => {
    const markup = renderToStaticMarkup(
      createElement(HomeDashboard, {
        balance: null,
        canViewChallenges: false,
        categories: [
          {
            id: "plastic-id",
            name: "Plastic",
            summary: "Rinse accepted containers and check local collection rules.",
          },
        ],
        displayName: "EcoMate member",
      }),
    );

    expect(markup).toContain('href="/guides"');
    expect(markup).toContain('href="/guides/plastic-id"');
    expect(markup).toContain("Rinse accepted containers and check local collection rules.");
  });
});