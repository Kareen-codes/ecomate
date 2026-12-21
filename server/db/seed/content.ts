export const activityCategorySeeds = [
  { name: "Paper & Cardboard", basePoints: 10 },
  { name: "Plastic", basePoints: 10 },
  { name: "Glass", basePoints: 10 },
  { name: "Metal", basePoints: 15 },
];

const placeholderCopy = "Placeholder seed copy. Replace with approved EcoMate content before the pilot.";

export const guideSeeds = [
  {
    categoryName: "Paper & Cardboard",
    title: "Placeholder guide: Paper and cardboard",
    steps: [placeholderCopy],
    commonMistakes: placeholderCopy,
  },
  {
    categoryName: "Plastic",
    title: "Placeholder guide: Plastic",
    steps: [placeholderCopy],
    commonMistakes: placeholderCopy,
  },
  {
    categoryName: "Glass",
    title: "Placeholder guide: Glass",
    steps: [placeholderCopy],
    commonMistakes: placeholderCopy,
  },
  {
    categoryName: "Metal",
    title: "Placeholder guide: Metal",
    steps: [placeholderCopy],
    commonMistakes: placeholderCopy,
  },
];

export const weeklyTemplateSeeds = [
  {
    title: "Placeholder weekly activity 1",
    instruction: placeholderCopy,
    categoryName: "Paper & Cardboard",
    points: 20,
    targetCount: 3,
  },
  {
    title: "Placeholder weekly activity 2",
    instruction: placeholderCopy,
    categoryName: "Plastic",
    points: 20,
    targetCount: 3,
  },
  {
    title: "Placeholder weekly activity 3",
    instruction: placeholderCopy,
    categoryName: "Glass",
    points: 20,
    targetCount: 3,
  },
];

export const meetupSpotSeeds = [
  { name: "Placeholder meetup spot 1", description: placeholderCopy },
  { name: "Placeholder meetup spot 2", description: placeholderCopy },
  { name: "Placeholder meetup spot 3", description: placeholderCopy },
];

export const rewardSeeds = [
  { type: "AIRTIME", title: "Demo airtime reward", ecopointsCost: 50 },
  { type: "DATA", title: "Demo data reward", ecopointsCost: 60 },
  { type: "VOUCHER", title: "Demo voucher reward", ecopointsCost: 70 },
  { type: "GIFT_CARD", title: "Demo gift card reward", ecopointsCost: 80 },
] as const;

export const sponsorSeeds = [
  { name: "Placeholder pilot sponsor 1", logoUrl: null },
  { name: "Placeholder pilot sponsor 2", logoUrl: null },
];