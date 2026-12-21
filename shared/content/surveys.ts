// Placeholder survey content. Same items are reused for BASELINE, END and FOLLOW_UP.
// Do not change ids or wording after launch. Answer keys live in server/modules/study, never here.

export const ATTITUDE_TITLE = "How do you feel about recycling?";

export const ATTITUDE_SCALE = [
  { value: 1, label: "Strongly disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neither agree nor disagree" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly agree" },
] as const;

export const ATTITUDE_QUESTIONS = [
  { id: "importance", label: "Recycling is an important way for me to protect the environment." },
  { id: "responsibility", label: "I feel responsible for the waste I produce on campus." },
  { id: "sorting", label: "Sorting my waste is worth the effort." },
  { id: "knowHow", label: "I know how to sort my waste correctly." },
  { id: "inconvenient", label: "I can recycle even when it is not convenient." },
  { id: "peers", label: "Most students I know try to recycle." },
  { id: "intention", label: "I plan to recycle at least once a week this month." },
  { id: "encourage", label: "I would encourage a friend to recycle." },
  { id: "reuse", label: "I find it practical to reuse or repair items instead of replacing them." },
  { id: "confidence", label: "I feel confident that my everyday choices can reduce waste." },
] as const;

export const KNOWLEDGE_TITLE = "A few quick questions";

export const NOT_SURE_VALUE = "notSure";

const NOT_SURE = { value: NOT_SURE_VALUE, label: "Not sure" } as const;

export const KNOWLEDGE_QUESTIONS = [
  {
    id: "rinseRecyclable",
    prompt: "Which item can usually be recycled after a quick rinse?",
    options: [
      { value: "a", label: "Used tissue" },
      { value: "b", label: "Plastic water bottle" },
      { value: "c", label: "Greasy pizza box" },
      { value: "d", label: "Broken ceramic plate" },
      NOT_SURE,
    ],
  },
  {
    id: "cleanRecyclables",
    prompt: "Why should containers be rinsed before recycling?",
    options: [
      { value: "a", label: "To make them lighter" },
      { value: "b", label: "To remove the label" },
      { value: "c", label: "Leftover food can spoil the whole batch" },
      { value: "d", label: "It makes no difference" },
      NOT_SURE,
    ],
  },
  {
    id: "eWaste",
    prompt: "Which item needs a special e-waste drop-off, not a normal bin?",
    options: [
      { value: "a", label: "Dead phone battery" },
      { value: "b", label: "Banana peel" },
      { value: "c", label: "Paper cup" },
      { value: "d", label: "Glass jar" },
      NOT_SURE,
    ],
  },
  {
    id: "reduceFirst",
    prompt: "What is usually the most effective way to cut waste?",
    options: [
      { value: "a", label: "Recycle everything" },
      { value: "b", label: "Burn it" },
      { value: "c", label: "Bury it" },
      { value: "d", label: "Use less in the first place" },
      NOT_SURE,
    ],
  },
  {
    id: "foodScraps",
    prompt: "What can you do with leftover food scraps?",
    options: [
      { value: "a", label: "Put them in the plastic bin" },
      { value: "b", label: "Compost them" },
      { value: "c", label: "Flush them" },
      { value: "d", label: "Burn them" },
      NOT_SURE,
    ],
  },
  {
    id: "landfill",
    prompt: "Which takes the longest to break down in a landfill?",
    options: [
      { value: "a", label: "Banana peel" },
      { value: "b", label: "Newspaper" },
      { value: "c", label: "Plastic bottle" },
      { value: "d", label: "Apple core" },
      NOT_SURE,
    ],
  },
  {
    id: "localRules",
    prompt: "What is the best way to check whether an item is accepted for recycling locally?",
    options: [
      { value: "a", label: "Check the local collection guidance" },
      { value: "b", label: "Assume anything with a recycling symbol is accepted" },
      { value: "c", label: "Assume every material is accepted" },
      { value: "d", label: "Ask the manufacturer to collect it" },
      NOT_SURE,
    ],
  },
] as const;

export const REWARD_PREFERENCES_TITLE = "Which rewards would you like to see first?";
export const REWARD_PREFERENCES_HELPER =
    "These are demo rewards with no real value. Your choice only changes the order we show them.";

export const REWARD_PREFERENCES = [
  { value: "AIRTIME", label: "Airtime" },
  { value: "DATA", label: "Data" },
  { value: "VOUCHER", label: "Vouchers" },
  { value: "GIFT_CARD", label: "Gift cards" },
] as const;