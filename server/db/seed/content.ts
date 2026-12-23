export const activityCategorySeeds = [
  {
    name: "Paper & Cardboard",
    summary: "Learn to keep accepted paper and cardboard clean, dry, and ready for local collection.",
    basePoints: 10,
  },
  {
    name: "Plastic",
    summary: "Learn to rinse plastic containers and sort them according to local collection rules.",
    basePoints: 10,
  },
  {
    name: "Glass",
    summary: "Learn to prepare glass packaging safely and check which items local collection accepts.",
    basePoints: 10,
  },
  {
    name: "Metal",
    summary: "Learn to sort metal containers and take batteries or electronics to the right drop-off.",
    basePoints: 15,
  },
];

const placeholderCopy = "Placeholder seed copy. Replace with approved EcoMate content before the pilot.";

export const guideSeeds = [
  {
    categoryName: "Paper & Cardboard",
    title: "Paper and cardboard recycling",
    steps: [
      "Use less paper where practical, and reuse or repair before recycling.",
      "Keep accepted paper and cardboard clean and dry; flatten boxes.",
      "Remove food, plastic wrap, and other non-paper parts before sorting.",
      "Check local guidance for cartons, coated paper, and items not accepted.",
    ],
    commonMistakes:
      "Greasy or wet paper can contaminate a recycling batch. Compost food scraps only when a local compost service accepts them.",
    whatCounts: [
      "Clean, dry newspaper, office paper, and cardboard that local collection guidance accepts.",
      "Flattened cardboard boxes with food and non-paper packaging removed.",
    ],
    whatDoesnt: [
      "Greasy or food-soiled paper and cardboard.",
      "Tissues, coated cartons, or laminated paper unless local guidance specifically accepts them.",
    ],
  },
  {
    categoryName: "Plastic",
    title: "Plastic recycling",
    steps: [
      "Empty bottles and containers, then give recyclable items a quick rinse to remove food residue.",
      "A clean plastic bottle is often accepted, but a recycling symbol alone does not guarantee local acceptance.",
      "Use less single-use packaging and reuse suitable containers before recycling.",
      "Check local rules for lids, tubs, bags, films, and other plastic packaging.",
    ],
    commonMistakes:
      "Leftover food can spoil a recycling batch. Check local guidance instead of assuming every plastic marked recyclable belongs in the bin.",
    whatCounts: [
      "Clean, empty plastic bottles and containers listed as accepted by local collection guidance.",
      "Rinsed plastic food or drink containers with food residue removed.",
    ],
    whatDoesnt: [
      "Containers with leftover food or liquid.",
      "Plastic bags, films, and packaging not specifically accepted by the local service.",
    ],
  },
  {
    categoryName: "Glass",
    title: "Glass recycling",
    steps: [
      "Empty and rinse glass bottles and jars accepted by your local collection.",
      "Keep broken glass out of recycling unless collection guidance explains how to handle it safely.",
      "Reuse suitable containers where practical; reducing waste starts with using less.",
      "Check local rules for glass colours, lids, drinking glasses, ceramics, and mirrors.",
    ],
    commonMistakes:
      "Drinking glasses, ceramics, mirrors, and broken glass may follow different rules from bottles and jars; check local guidance.",
    whatCounts: [
      "Empty glass bottles and jars accepted by the local collection service.",
      "Rinsed glass food and drink containers with lids handled according to local instructions.",
    ],
    whatDoesnt: [
      "Drinking glasses, ceramics, mirrors, and window glass unless local guidance accepts them.",
      "Broken glass unless the local service provides safe handling instructions.",
    ],
  },
  {
    categoryName: "Metal",
    title: "Metal recycling",
    steps: [
      "Empty and rinse accepted metal cans to remove food and drink residue.",
      "Use less and reuse suitable containers before recycling.",
      "Take phones, batteries, chargers, and electronics to a designated e-waste drop-off, not a regular bin.",
      "Check local rules for accepted metal items and special drop-off locations.",
    ],
    commonMistakes:
      "Batteries, phones, and chargers need a designated e-waste drop-off, not ordinary metal recycling. Compost food scraps only where a local service accepts them.",
    whatCounts: [
      "Clean, empty aluminium or steel cans listed as accepted by local collection guidance.",
      "Other metal packaging only when the local service confirms it is accepted.",
    ],
    whatDoesnt: [
      "Phones, batteries, chargers, and other electronics; use a designated e-waste drop-off.",
      "Pressurised containers, sharp metal, and other items excluded by local collection rules.",
    ],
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