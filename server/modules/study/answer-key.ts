// Server only. Never import from shared/ or client code.
// Keys are KNOWLEDGE_QUESTIONS ids in shared/content/surveys.ts. Values are option values.
export const KNOWLEDGE_ANSWER_KEY: Readonly<Record<string, string>> = {
    rinseRecyclable: "b",
    cleanRecyclables: "c",
    eWaste: "a",
    reduceFirst: "d",
    foodScraps: "b",
    landfill: "c",
    localRules: "a",
};