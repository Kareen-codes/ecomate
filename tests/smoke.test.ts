import { describe, expect, it } from "vitest";
import { ATTITUDE_QUESTIONS } from "@/shared/content/surveys";

describe("project setup", () => {
  it("resolves the repository alias and loads shared content", () => {
    expect(ATTITUDE_QUESTIONS.length).toBeGreaterThan(0);
  });
});