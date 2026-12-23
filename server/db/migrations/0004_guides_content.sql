ALTER TABLE "activity_categories" ADD COLUMN "summary" text;--> statement-breakpoint
ALTER TABLE "guides" ADD COLUMN "what_counts" text[];--> statement-breakpoint
ALTER TABLE "guides" ADD COLUMN "what_doesnt" text[];--> statement-breakpoint
UPDATE "activity_categories"
SET "summary" = CASE "name"
  WHEN 'Paper & Cardboard' THEN 'Learn to keep accepted paper and cardboard clean, dry, and ready for local collection.'
  WHEN 'Plastic' THEN 'Learn to rinse plastic containers and sort them according to local collection rules.'
  WHEN 'Glass' THEN 'Learn to prepare glass packaging safely and check which items local collection accepts.'
  WHEN 'Metal' THEN 'Learn to sort metal containers and take batteries or electronics to the right drop-off.'
  ELSE 'Use local collection guidance to check whether this material is accepted.'
END
WHERE "summary" IS NULL;--> statement-breakpoint
UPDATE "guides" AS guide
SET
  "title" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN 'Paper and cardboard recycling'
    WHEN 'Plastic' THEN 'Plastic recycling'
    WHEN 'Glass' THEN 'Glass recycling'
    WHEN 'Metal' THEN 'Metal recycling'
  END,
  "steps" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN ARRAY[
      'Use less paper where practical, and reuse or repair before recycling.',
      'Keep accepted paper and cardboard clean and dry; flatten boxes.',
      'Remove food, plastic wrap, and other non-paper parts before sorting.',
      'Check local guidance for cartons, coated paper, and items not accepted.'
    ]::text[]
    WHEN 'Plastic' THEN ARRAY[
      'Empty bottles and containers, then give recyclable items a quick rinse to remove food residue.',
      'A clean plastic bottle is often accepted, but a recycling symbol alone does not guarantee local acceptance.',
      'Use less single-use packaging and reuse suitable containers before recycling.',
      'Check local rules for lids, tubs, bags, films, and other plastic packaging.'
    ]::text[]
    WHEN 'Glass' THEN ARRAY[
      'Empty and rinse glass bottles and jars accepted by your local collection.',
      'Keep broken glass out of recycling unless collection guidance explains how to handle it safely.',
      'Reuse suitable containers where practical; reducing waste starts with using less.',
      'Check local rules for glass colours, lids, drinking glasses, ceramics, and mirrors.'
    ]::text[]
    WHEN 'Metal' THEN ARRAY[
      'Empty and rinse accepted metal cans to remove food and drink residue.',
      'Use less and reuse suitable containers before recycling.',
      'Take phones, batteries, chargers, and electronics to a designated e-waste drop-off, not a regular bin.',
      'Check local rules for accepted metal items and special drop-off locations.'
    ]::text[]
  END,
  "common_mistakes" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN 'Greasy or wet paper can contaminate a recycling batch. Compost food scraps only when a local compost service accepts them.'
    WHEN 'Plastic' THEN 'Leftover food can spoil a recycling batch. Check local guidance instead of assuming every plastic marked recyclable belongs in the bin.'
    WHEN 'Glass' THEN 'Drinking glasses, ceramics, mirrors, and broken glass may follow different rules from bottles and jars; check local guidance.'
    WHEN 'Metal' THEN 'Batteries, phones, and chargers need a designated e-waste drop-off, not ordinary metal recycling. Compost food scraps only where a local service accepts them.'
  END,
  "what_counts" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN ARRAY[
      'Clean, dry newspaper, office paper, and cardboard that local collection guidance accepts.',
      'Flattened cardboard boxes with food and non-paper packaging removed.'
    ]::text[]
    WHEN 'Plastic' THEN ARRAY[
      'Clean, empty plastic bottles and containers listed as accepted by local collection guidance.',
      'Rinsed plastic food or drink containers with food residue removed.'
    ]::text[]
    WHEN 'Glass' THEN ARRAY[
      'Empty glass bottles and jars accepted by the local collection service.',
      'Rinsed glass food and drink containers with lids handled according to local instructions.'
    ]::text[]
    WHEN 'Metal' THEN ARRAY[
      'Clean, empty aluminium or steel cans listed as accepted by local collection guidance.',
      'Other metal packaging only when the local service confirms it is accepted.'
    ]::text[]
  END,
  "what_doesnt" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN ARRAY[
      'Greasy or food-soiled paper and cardboard.',
      'Tissues, coated cartons, or laminated paper unless local guidance specifically accepts them.'
    ]::text[]
    WHEN 'Plastic' THEN ARRAY[
      'Containers with leftover food or liquid.',
      'Plastic bags, films, and packaging not specifically accepted by the local service.'
    ]::text[]
    WHEN 'Glass' THEN ARRAY[
      'Drinking glasses, ceramics, mirrors, and window glass unless local guidance accepts them.',
      'Broken glass unless the local service provides safe handling instructions.'
    ]::text[]
    WHEN 'Metal' THEN ARRAY[
      'Phones, batteries, chargers, and other electronics; use a designated e-waste drop-off.',
      'Pressurised containers, sharp metal, and other items excluded by local collection rules.'
    ]::text[]
  END
FROM "activity_categories" AS category
WHERE guide."category_id" = category."id"
  AND guide."title" = CASE category."name"
    WHEN 'Paper & Cardboard' THEN 'Placeholder guide: Paper and cardboard'
    WHEN 'Plastic' THEN 'Placeholder guide: Plastic'
    WHEN 'Glass' THEN 'Placeholder guide: Glass'
    WHEN 'Metal' THEN 'Placeholder guide: Metal'
  END
  AND guide."steps" = ARRAY['Placeholder seed copy. Replace with approved EcoMate content before the pilot.']::text[]
  AND guide."common_mistakes" = 'Placeholder seed copy. Replace with approved EcoMate content before the pilot.';--> statement-breakpoint
UPDATE "guides"
SET "what_counts" = ARRAY['Items listed as accepted in current local collection guidance.']::text[]
WHERE "what_counts" IS NULL;--> statement-breakpoint
UPDATE "guides"
SET "what_doesnt" = ARRAY['Items excluded by local collection guidance or sent to a special drop-off.']::text[]
WHERE "what_doesnt" IS NULL;--> statement-breakpoint
ALTER TABLE "activity_categories" ALTER COLUMN "summary" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "guides" ALTER COLUMN "what_counts" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "guides" ALTER COLUMN "what_doesnt" SET NOT NULL;