-- Add missing universe column to content_items table
-- The Prisma schema has both universeId (FK) and universe (denormalized name)
-- but the initial migration only created universeId

ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "universe" TEXT;

-- Backfill universe from universeId via join with universes table
UPDATE "content_items" ci
SET "universe" = u."name"
FROM "universes" u
WHERE ci."universeId" = u."id"
  AND ci."universe" IS NULL;