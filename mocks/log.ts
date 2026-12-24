export type MockLogCategory = Readonly<{
  id: string;
  name: string;
}>;

export const MOCK_LOG_CATEGORIES = [
  { id: "plastic-bottles-pet", name: "Plastic bottles (PET)" },
  { id: "paper", name: "Paper" },
  { id: "metal", name: "Metal" },
  { id: "glass", name: "Glass" },
  { id: "textile", name: "Textile" },
  { id: "e-waste", name: "E-waste" },
] as const satisfies readonly MockLogCategory[];

export const MOCK_WEEKLY_CHALLENGE_ATTACHED = true;

const GUIDE_CATEGORY_TO_MOCK_LOG_CATEGORY: Readonly<Record<string, string>> = {
  "Paper & Cardboard": "paper",
  Plastic: "plastic-bottles-pet",
  Glass: "glass",
  Metal: "metal",
};

export function getMockLogCategoryIdForGuideName(categoryName: string): string | null {
  return GUIDE_CATEGORY_TO_MOCK_LOG_CATEGORY[categoryName] ?? null;
}

export function resolveMockLogCategoryId(
  category: string | string[] | undefined,
  mockCategory: string | string[] | undefined,
): string | null {
  const candidate =
    typeof mockCategory === "string"
      ? mockCategory
      : typeof category === "string"
        ? category
        : null;

  return MOCK_LOG_CATEGORIES.some((item) => item.id === candidate) ? candidate : null;
}

export type MockLogResultStatus = "PENDING" | "UNREVIEWED";

export function getMockLogResultStatus(
  hasCommunityChallenges: boolean,
): MockLogResultStatus {
  return hasCommunityChallenges ? "PENDING" : "UNREVIEWED";
}