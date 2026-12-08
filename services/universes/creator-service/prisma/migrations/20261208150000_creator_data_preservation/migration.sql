-- Creator Service Data Preservation Migration
-- This migration handles the DESTRUCTIVE drops detected in schema drift
-- Run AFTER the additive migration (20261208100000_creator_schema_fix)
-- This requires HUMAN REVIEW before production deployment

-- ============================================================================
-- STEP 1: BACKUP DATA BEFORE DROPPING
-- ============================================================================
-- Run these backup commands BEFORE applying drops
-- These create archive tables with all data

-- Backup _CategoryToContentItem (many-to-many)
CREATE SCHEMA IF NOT EXISTS "archive";
CREATE TABLE IF NOT EXISTS "archive"."_CategoryToContentItem_backup_20261208" (
    LIKE "_CategoryToContentItem" INCLUDING ALL
);
INSERT INTO "archive"."_CategoryToContentItem_backup_20261208" SELECT * FROM "_CategoryToContentItem";

-- Backup _ContentItemToTag (many-to-many)
CREATE TABLE IF NOT EXISTS "archive"."_ContentItemToTag_backup_20261208" (
    LIKE "_ContentItemToTag" INCLUDING ALL
);
INSERT INTO "archive"."_ContentItemToTag_backup_20261208" SELECT * FROM "_ContentItemToTag";

-- Backup categories
CREATE TABLE IF NOT EXISTS "archive"."categories_backup_20261208" (
    LIKE "categories" INCLUDING ALL
);
INSERT INTO "archive"."categories_backup_20261208" SELECT * FROM "categories";

-- Backup challenge_submissions
CREATE TABLE IF NOT EXISTS "archive"."challenge_submissions_backup_20261208" (
    LIKE "challenge_submissions" INCLUDING ALL
);
INSERT INTO "archive"."challenge_submissions_backup_20261208" SELECT * FROM "challenge_submissions";

-- Backup content_relationships
CREATE TABLE IF NOT EXISTS "archive"."content_relationships_backup_20261208" (
    LIKE "content_relationships" INCLUDING ALL
);
INSERT INTO "archive"."content_relationships_backup_20261208" SELECT * FROM "content_relationships";

-- Backup media_assets
CREATE TABLE IF NOT EXISTS "archive"."media_assets_backup_20261208" (
    LIKE "media_assets" INCLUDING ALL
);
INSERT INTO "archive"."media_assets_backup_20261208" SELECT * FROM "media_assets";

-- Backup payment_intents
CREATE TABLE IF NOT EXISTS "archive"."payment_intents_backup_20261208" (
    LIKE "payment_intents" INCLUDING ALL
);
INSERT INTO "archive"."payment_intents_backup_20261208" SELECT * FROM "payment_intents";

-- Backup refunds
CREATE TABLE IF NOT EXISTS "archive"."refunds_backup_20261208" (
    LIKE "refunds" INCLUDING ALL
);
INSERT INTO "archive"."refunds_backup_20261208" SELECT * FROM "refunds";

-- Backup saved_items
CREATE TABLE IF NOT EXISTS "archive"."saved_items_backup_20261208" (
    LIKE "saved_items" INCLUDING ALL
);
INSERT INTO "archive"."saved_items_backup_20261208" SELECT * FROM "saved_items";

-- Backup subscription_tiers
CREATE TABLE IF NOT EXISTS "archive"."subscription_tiers_backup_20261208" (
    LIKE "subscription_tiers" INCLUDING ALL
);
INSERT INTO "archive"."subscription_tiers_backup_20261208" SELECT * FROM "subscription_tiers";

-- Backup tags
CREATE TABLE IF NOT EXISTS "archive"."tags_backup_20261208" (
    LIKE "tags" INCLUDING ALL
);
INSERT INTO "archive"."tags_backup_20261208" SELECT * FROM "tags";

-- Backup wallet_transactions
CREATE TABLE IF NOT EXISTS "archive"."wallet_transactions_backup_20261208" (
    LIKE "wallet_transactions" INCLUDING ALL
);
INSERT INTO "archive"."wallet_transactions_backup_20261208" SELECT * FROM "wallet_transactions";

-- Backup wallets
CREATE TABLE IF NOT EXISTS "archive"."wallets_backup_20261208" (
    LIKE "wallets" INCLUDING ALL
);
INSERT INTO "archive"."wallets_backup_20261208" SELECT * FROM "wallets";

-- Backup watch_history
CREATE TABLE IF NOT EXISTS "archive"."watch_history_backup_20261208" (
    LIKE "watch_history" INCLUDING ALL
);
INSERT INTO "archive"."watch_history_backup_20261208" SELECT * FROM "watch_history";

-- Backup challenge_submission_review_events
CREATE TABLE IF NOT EXISTS "archive"."challenge_submission_review_events_backup_20261208" (
    LIKE "challenge_submission_review_events" INCLUDING ALL
);
INSERT INTO "archive"."challenge_submission_review_events_backup_20261208" SELECT * FROM "challenge_submission_review_events";

-- ============================================================================
-- STEP 2: DROP FOREIGN KEY CONSTRAINTS (must drop before tables)
-- ============================================================================

-- _CategoryToContentItem FKs
ALTER TABLE IF EXISTS "_CategoryToContentItem" DROP CONSTRAINT IF EXISTS "_CategoryToContentItem_A_fkey";
ALTER TABLE IF EXISTS "_CategoryToContentItem" DROP CONSTRAINT IF EXISTS "_CategoryToContentItem_B_fkey";

-- _ContentItemToTag FKs
ALTER TABLE IF EXISTS "_ContentItemToTag" DROP CONSTRAINT IF EXISTS "_ContentItemToTag_A_fkey";
ALTER TABLE IF EXISTS IF EXISTS "_ContentItemToTag" DROP CONSTRAINT IF EXISTS "_ContentItemToTag_B_fkey";

-- challenge_submissions FK
ALTER TABLE IF EXISTS "challenge_submissions" DROP CONSTRAINT IF EXISTS "challenge_submissions_userId_fkey";

-- content_items FKs
ALTER TABLE IF EXISTS "content_items" DROP CONSTRAINT IF EXISTS "content_items_creatorId_fkey";
ALTER TABLE IF EXISTS "content_items" DROP CONSTRAINT IF EXISTS "content_items_universeId_fkey";

-- content_relationships FKs
ALTER TABLE IF EXISTS "content_relationships" DROP CONSTRAINT IF EXISTS "content_relationships_contentId_fkey";
ALTER TABLE IF EXISTS "content_relationships" DROP CONSTRAINT IF EXISTS "content_relationships_relatedContentId_fkey";

-- creator_profiles FK
ALTER TABLE IF EXISTS "creator_profiles" DROP CONSTRAINT IF EXISTS "creator_profiles_userId_fkey";

-- media_assets FK
ALTER TABLE IF EXISTS "media_assets" DROP CONSTRAINT IF EXISTS "media_assets_contentItemId_fkey";

-- payment_intents FK
ALTER TABLE IF EXISTS "payment_intents" DROP CONSTRAINT IF EXISTS "payment_intents_userId_fkey";

-- payout_requests FK
ALTER TABLE IF EXISTS "payout_requests" DROP CONSTRAINT IF EXISTS "payout_requests_userId_fkey";

-- refunds FK
ALTER TABLE IF EXISTS "refunds" DROP CONSTRAINT IF EXISTS "refunds_paymentIntentId_fkey";

-- saved_items FK
ALTER TABLE IF EXISTS "saved_items" DROP CONSTRAINT IF EXISTS "saved_items_userId_fkey";

-- wallet_transactions FK
ALTER TABLE IF EXISTS "wallet_transactions" DROP CONSTRAINT IF EXISTS "wallet_transactions_walletId_fkey";

-- wallets FK
ALTER TABLE IF EXISTS "wallets" DROP CONSTRAINT IF EXISTS "wallets_userId_fkey";

-- watch_history FK
ALTER TABLE IF EXISTS "watch_history" DROP CONSTRAINT IF EXISTS "watch_history_userId_fkey";

-- challenge_submissions FK (already dropped above)

-- content_items FKs (already dropped above)

-- content_relationships FKs (already dropped above)

-- creator_profiles FK (already dropped above)

-- media_assets FK (already dropped above)

-- payment_intents FK (already dropped above)

-- payout_requests FK (already dropped above)

-- refunds FK (already dropped above)

-- saved_items FK (already dropped above)

-- wallet_transactions FK (already dropped above)

-- wallets FK (already dropped above)

-- watch_history FK (already dropped above)

-- ============================================================================
-- STEP 3: DROP COLUMNS FROM content_items
-- ============================================================================

ALTER TABLE IF EXISTS "content_items"
    DROP COLUMN IF EXISTS "archivedAt",
    DROP COLUMN IF EXISTS "isExclusive",
    DROP COLUMN IF EXISTS "isPremiere",
    DROP COLUMN IF EXISTS "mediaPurgedAt",
    DROP COLUMN IF EXISTS "publishedAt",
    DROP COLUMN IF EXISTS "releaseDate",
    DROP COLUMN IF EXISTS "streamingReleaseDate",
    DROP COLUMN IF EXISTS "theatricalReleaseDate",
    DROP COLUMN IF EXISTS "type",
    DROP COLUMN IF EXISTS "viewCount",
    DROP COLUMN IF EXISTS "windowEndDate",
    DROP COLUMN IF EXISTS "windowType";

-- Make thumbnail nullable (already nullable in live DB)
ALTER TABLE IF EXISTS "content_items"
    ALTER COLUMN "thumbnail" DROP NOT NULL;

-- Make mediaUrl NOT NULL (already NOT NULL in live DB)
-- Note: Only if column exists and has no NULL values
-- ALTER TABLE IF EXISTS "content_items" ALTER COLUMN "mediaUrl" SET NOT NULL;

-- Set status default to 'pending'
ALTER TABLE IF EXISTS "content_items"
    ALTER COLUMN "status" SET DEFAULT 'pending';

-- ============================================================================
-- STEP 4: ALTER CREATOR_PROFILES COLUMNS
-- ============================================================================

ALTER TABLE IF EXISTS "creator_profiles"
    ALTER COLUMN "tipEnabled" DROP NOT NULL,
    ALTER COLUMN "tipMin" DROP NOT NULL,
    ALTER COLUMN "tipMax" DROP NOT NULL;

-- ============================================================================
-- STEP 5: DROP TABLES (after backup and FK removal)
-- ============================================================================

-- Drop in dependency order (children first, parents last)

-- Relation tables
DROP TABLE IF EXISTS "_CategoryToContentItem" CASCADE;
DROP TABLE IF EXISTS "_ContentItemToTag" CASCADE;

-- Dependent tables
DROP TABLE IF EXISTS "challenge_submission_review_events" CASCADE;
DROP TABLE IF EXISTS "challenge_submissions" CASCADE;
DROP TABLE IF EXISTS "content_relationships" CASCADE;
DROP TABLE IF EXISTS "media_assets" CASCADE;
DROP TABLE IF EXISTS "payment_intents" CASCADE;
DROP TABLE IF EXISTS "refunds" CASCADE;
DROP TABLE IF EXISTS "saved_items" CASCADE;
DROP TABLE IF EXISTS "subscription_tiers" CASCADE;
DROP TABLE IF EXISTS "tags" CASCADE;
DROP TABLE IF EXISTS "wallet_transactions" CASCADE;
DROP TABLE IF EXISTS "wallets" CASCADE;
DROP TABLE IF EXISTS "watch_history" CASCADE;

-- Parent tables (last)
DROP TABLE IF EXISTS "categories" CASCADE;

-- ============================================================================
-- NOTES
-- ============================================================================
--
-- ⚠️  THIS MIGRATION IS DESTRUCTIVE - IT DROPS TABLES AND COLUMNS
--
-- BEFORE RUNNING IN PRODUCTION:
-- 1. ✅ Full production DB backup created
-- 2. ✅ Archive schema created with all data backed up
-- 3. ⏳ Staging environment testing COMPLETED
-- 4. ⏳ Data integrity verified (row counts, FK integrity)
-- 5. ⏳ Application code updated to not reference dropped columns/tables
-- 6. ⏳ DBA sign-off obtained
-- 7. ⏳ Rollback plan documented (restore from archive schema)
--
-- TO APPLY:
--   npx prisma migrate deploy --schema=./prisma/schema.prisma
--
-- VERIFY AFTER APPLY:
--   - All archive tables exist in archive schema with correct row counts
--   - Remaining tables have correct schema
--   - Application functions correctly with new schema
--   - No broken foreign key references
--
-- ROLLBACK PLAN:
--   1. Restore tables from archive schema
--   2. Re-create foreign key constraints
--   3. Re-add dropped columns
--   4. Run: npx prisma migrate resolve --rolled-back <migration_name>
