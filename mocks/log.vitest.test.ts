import { describe, expect, it } from "vitest";
import {
  getMockLogCategoryIdForGuideName,
  getMockLogResultStatus,
  MOCK_LOG_CATEGORIES,
  resolveMockLogCategoryId,
} from "@/mocks/log";

describe("MOCK_LOG_CATEGORIES", () => {
  it("provides the requested local categories in display order", () => {
    expect(MOCK_LOG_CATEGORIES.map((category) => category.name)).toEqual([
      "Plastic bottles (PET)",
      "Paper",
      "Metal",
      "Glass",
      "Textile",
      "E-waste",
    ]);
  });

  it("maps guide category names to mock category keys", () => {
    expect(getMockLogCategoryIdForGuideName("Plastic")).toBe("plastic-bottles-pet");
    expect(getMockLogCategoryIdForGuideName("Paper & Cardboard")).toBe("paper");
    expect(getMockLogCategoryIdForGuideName("Metal")).toBe("metal");
    expect(getMockLogCategoryIdForGuideName("Glass")).toBe("glass");
    expect(getMockLogCategoryIdForGuideName("Textile")).toBeNull();
  });

  it("accepts only known local categories and prefers the guide alias", () => {
    expect(resolveMockLogCategoryId("not-a-mock-id", "paper")).toBe("paper");
    expect(resolveMockLogCategoryId("metal", undefined)).toBe("metal");
    expect(resolveMockLogCategoryId("unknown", undefined)).toBeNull();
  });
});

describe("getMockLogResultStatus", () => {
  it("maps community-challenge capability to the pending preview", () => {
    expect(getMockLogResultStatus(true)).toBe("PENDING");
  });

  it("maps other capability sets to the logged preview", () => {
    expect(getMockLogResultStatus(false)).toBe("UNREVIEWED");
  });
});