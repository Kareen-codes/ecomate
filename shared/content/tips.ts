// Everyday recycling tips. Shown on Home. Same tip for everyone, rotates every 30 minutes.
// No points or rewards wording: arm A sees these too.

export const TIP_ROTATION_MINUTES = 30;

export const RECYCLING_TIPS = [
  "Rinse bottles and cans before recycling. Leftover food can spoil a whole batch.",
  "A quick swirl is enough. You don't need to scrub containers spotless.",
  "Crush plastic bottles to save space in your bin or bag.",
  "Check whether your collector wants bottle caps on or off, then follow that.",
  "Keep sachet water bags together and hand them to a collector instead of dropping them on the street.",
  "Carry a refillable bottle. The best waste is the waste you never make.",
  "Keep paper dry. Wet or greasy paper is hard to recycle.",
  "Flatten cardboard boxes so more of them fit in a bin.",
  "With a greasy pizza box, tear off the clean part to recycle and bin the greasy part.",
  "Take plastic covers off old exercise books before you recycle the paper.",
  "Print on both sides of the page to use half the paper.",
  "Use the blank pages in old notebooks for rough work before you recycle them.",
  "Used tissues and napkins can't be recycled. Put them in the general bin.",
  "Glass jars and bottles can be recycled many times. Rinse them and keep them whole.",
  "Wrap broken glass in paper before binning it so nobody gets cut.",
  "Reuse glass jars to store food, spices or stationery.",
  "Aluminium and steel cans are both recyclable. Rinse and crush them.",
  "Clean aluminium foil can be recycled. Scrunch it into a ball first.",
  "Never put batteries in the normal bin. Take them to an e-waste drop-off.",
  "Old phones and chargers are e-waste. Keep them for a drop-off or repair, and never burn them.",
  "Before you recycle a working phone or laptop, think about repairing or reselling it first.",
  "Back up and wipe your data before you give away an old phone or laptop.",
  "Use rechargeable batteries to cut down on waste.",
  "Never burn plastic. The smoke is harmful to breathe.",
  "Compost food scraps such as peels, vegetable offcuts and eggshells.",
  "Fruit and vegetable peels make good compost for a garden.",
  "Don't flush food scraps or wet wipes. They block drains.",
  "Plan your meals and buy only what you will eat to cut food waste.",
  "Turn leftovers into tomorrow's meal instead of binning them.",
  "Check the local collection guidance to see what is accepted. Rules differ from place to place.",
  "A recycling symbol doesn't always mean an item is accepted locally. Check first.",
  "If you're unsure about an item, ask the collector or check the guidance before you bin it.",
  "Separate waste at the source: one bag for recyclables, one for the rest.",
  "Keep a small bin for recyclables where you study or live so sorting becomes a habit.",
  "Take your own bag shopping and say no to extra nylon bags.",
  "Reuse shopping bags as many times as you can.",
  "Repair before you replace. A shoe, bag or zip can often be fixed cheaply.",
  "Give clothes you no longer wear to friends or a donation point instead of binning them.",
  "Swap or sell textbooks and notes at the end of the semester.",
  "Buy second-hand when you can. Someone's old item is your new one.",
  "Choose products with less packaging or refill options.",
  "Bring your own food container to the canteen to avoid disposable packs.",
  "Say no to disposable cutlery and straws when you don't need them.",
  "Don't litter, even small items. Litter blocks drains and can cause flooding.",
  "Pick up litter near you and put it in a bin. Small actions add up.",
  "Collect used cooking oil in a bottle instead of pouring it down the drain.",
  "Empty and flatten juice and milk cartons, and check whether your collector takes them.",
  "Reuse bubble wrap and packaging when you store or post items.",
  "Rinse sturdy takeaway containers and reuse them for storage.",
  "When you log an activity, show the items clearly in both photos.",
] as const;

export type RecyclingTip = (typeof RECYCLING_TIPS)[number];

// Same tip for all users within a 30-minute window. Never repeats the previous window's tip.
function indexForWindow(windowNumber: number): number {
  const hash = Math.imul(windowNumber ^ 0x9e3779b9, 2654435761) >>> 0;
  return hash % RECYCLING_TIPS.length;
}

export function getCurrentTip(now: Date = new Date()): RecyclingTip {
  const windowNumber = Math.floor(now.getTime() / (TIP_ROTATION_MINUTES * 60_000));
  let index = indexForWindow(windowNumber);
  if (index === indexForWindow(windowNumber - 1)) {
    index = (index + 1) % RECYCLING_TIPS.length;
  }
  return RECYCLING_TIPS[index];
}