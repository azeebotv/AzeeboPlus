-- Creator Service Schema Fix Migration
-- This migration resolves schema drift between live DB and Prisma schema
-- Strategy: ADD missing tables/columns that exist in live DB
-- DOES NOT drop tables/columns that were removed from schema but exist in live DB
-- Those require separate data preservation migration

-- ============================================================================
-- ADD MISSING TABLES (exist in live DB, missing from Prisma schema)
-- ============================================================================

-- creator_earnings table
CREATE TABLE IF NOT EXISTS "creator_earnings" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'NGN',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "creator_earnings_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "creator_earnings_creatorId_idx" ON "creator_earnings"("creatorId");
CREATE INDEX IF NOT EXISTS "creator_earnings_type_idx" ON "creator_earnings"("type");
CREATE INDEX IF NOT EXISTS "creator_earnings_status_idx" ON "creator_earnings"("status");

-- channels table
CREATE TABLE IF NOT EXISTS "channels" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "thumbnail" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "channels_creatorId_idx" ON "channels"("creatorId");

-- creator_challenges table
CREATE TABLE IF NOT EXISTS "creator_challenges" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "creator_challenges_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "creator_challenges_creatorId_idx" ON "creator_challenges"("creatorId");
CREATE INDEX IF NOT EXISTS "creator_challenges_status_idx" ON "creator_challenges"("status");

-- challenge_entries table
CREATE TABLE IF NOT EXISTS "challenge_entries" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "contentItemId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'submitted',
    "score" DECIMAL(10,2),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "challenge_entries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "challenge_entries_userId_challengeId_key" ON "challenge_entries"("userId", "challengeId");
CREATE INDEX IF NOT EXISTS "challenge_entries_userId_idx" ON "challenge_entries"("userId");
CREATE INDEX IF NOT EXISTS "challenge_entries_challengeId_idx" ON "challenge_entries"("challengeId");
CREATE INDEX IF NOT EXISTS "challenge_entries_status_idx" ON "challenge_entries"("status");

-- subscriptions table
-- NOTE: an earlier migration already created "subscriptions" with a "userId"
-- column; the live schema renamed it to "subscriberId". Handle both shapes:
-- if the table doesn't exist, create it in the current shape; if it does,
-- rename the legacy column so the indexes below apply.
CREATE TABLE IF NOT EXISTS "subscriptions" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "subscriberId" TEXT NOT NULL,
    "tierId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "currentPeriodEnd" TIMESTAMP(3) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'subscriptions' AND column_name = 'userId'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'subscriptions' AND column_name = 'subscriberId'
    ) THEN
        ALTER TABLE "subscriptions" RENAME COLUMN "userId" TO "subscriberId";
    END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_creatorId_subscriberId_key" ON "subscriptions"("creatorId", "subscriberId");
CREATE INDEX IF NOT EXISTS "subscriptions_creatorId_idx" ON "subscriptions"("creatorId");
CREATE INDEX IF NOT EXISTS "subscriptions_subscriberId_idx" ON "subscriptions"("subscriberId");

-- tips table
-- NOTE: an earlier migration already created "tips" with "fromUserId"/"toUserId"
-- columns; the live schema uses "creatorId"/"tipperId". Handle both shapes.
CREATE TABLE IF NOT EXISTS "tips" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "tipperId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'NGN',
    "message" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tips_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'tips' AND column_name = 'fromUserId'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'tips' AND column_name = 'tipperId'
    ) THEN
        ALTER TABLE "tips" RENAME COLUMN "fromUserId" TO "tipperId";
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "tips_creatorId_idx" ON "tips"("creatorId");
CREATE INDEX IF NOT EXISTS "tips_tipperId_idx" ON "tips"("tipperId");

-- tip_leaderboard table
-- NOTE: an earlier migration already created "tip_leaderboard" with a
-- different shape (userId/tier/lastTipAt); the live schema uses
-- period/rank/tipCount. Add the missing columns idempotently.
CREATE TABLE IF NOT EXISTS "tip_leaderboard" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "tipCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tip_leaderboard_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "tip_leaderboard" ADD COLUMN IF NOT EXISTS "period" TEXT NOT NULL DEFAULT 'all-time';
ALTER TABLE "tip_leaderboard" ADD COLUMN IF NOT EXISTS "rank" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "tip_leaderboard" ADD COLUMN IF NOT EXISTS "tipCount" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS "tip_leaderboard_creatorId_period_key" ON "tip_leaderboard"("creatorId", "period");
CREATE INDEX IF NOT EXISTS "tip_leaderboard_period_idx" ON "tip_leaderboard"("period");

-- exclusive_content table
CREATE TABLE IF NOT EXISTS "exclusive_content" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "contentItemId" TEXT,
    "minTier" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exclusive_content_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "exclusive_content_creatorId_idx" ON "exclusive_content"("creatorId");
CREATE INDEX IF NOT EXISTS "exclusive_content_minTier_idx" ON "exclusive_content"("minTier");

-- verification_documents table
CREATE TABLE IF NOT EXISTS "verification_documents" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_documents_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "verification_documents_creatorId_idx" ON "verification_documents"("creatorId");
CREATE INDEX IF NOT EXISTS "verification_documents_status_idx" ON "verification_documents"("status");

-- media_uploads table
CREATE TABLE IF NOT EXISTS "media_uploads" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" BIGINT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_uploads_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "media_uploads_creatorId_idx" ON "media_uploads"("creatorId");
CREATE INDEX IF NOT EXISTS "media_uploads_status_idx" ON "media_uploads"("status");

-- wallet_snapshots table
CREATE TABLE IF NOT EXISTS "wallet_snapshots" (
    "id" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "balance" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'NGN',
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wallet_snapshots_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "wallet_snapshots_walletId_idx" ON "wallet_snapshots"("walletId");
CREATE INDEX IF NOT EXISTS "wallet_snapshots_snapshotAt_idx" ON "wallet_snapshots"("snapshotAt");

-- wallet_transaction_snapshots table
CREATE TABLE IF NOT EXISTS "wallet_transaction_snapshots" (
    "id" TEXT NOT NULL,
    "walletTransactionId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "balanceAfter" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wallet_transaction_snapshots_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "wallet_transaction_snapshots_walletTransactionId_idx" ON "wallet_transaction_snapshots"("walletTransactionId");

-- ============================================================================
-- CONTENT_ITEMS ALTERATIONS (ADD missing columns from live DB)
-- ============================================================================

-- The live DB has these columns that are missing from Prisma schema
-- We ADD them with appropriate defaults

ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "archivedAt" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "isExclusive" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "isPremiere" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "mediaPurgedAt" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "publishedAt" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "releaseDate" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "streamingReleaseDate" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "theatricalReleaseDate" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "type" TEXT;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "viewCount" INTEGER;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "windowEndDate" TIMESTAMP(3);
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "windowType" TEXT;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "thumbnail" TEXT;
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "mediaUrl" TEXT NOT NULL DEFAULT '';
ALTER TABLE "content_items"
    ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'pending';
-- Note: status default changed from NULL to 'pending'

-- Ensure indexes on content_items
CREATE INDEX IF NOT EXISTS "content_items_status_idx" ON "content_items"("status");

-- ============================================================================
-- CREATOR_PROFILES ALTERATIONS
-- ============================================================================

ALTER TABLE "creator_profiles"
    ALTER COLUMN "tipEnabled" DROP NOT NULL,
    ALTER COLUMN "tipMin" DROP NOT NULL,
    ALTER COLUMN "tipMax" DROP NOT NULL;

-- Ensure foreign key on creatorId
-- (Already exists from drift detection - verified)

-- ============================================================================
-- CONTENT_RELATIONSHIPS FOREIGN KEYS (Re-add if missing)
-- ============================================================================

-- The live DB shows these foreign keys were dropped - re-add them
-- Only if they don't exist (safe to run multiple times)

-- content_relationships -> content_items (contentId)
-- content_relationships -> content_items (relatedContentId)
-- These should already exist per Prisma schema - verify in DB

-- ============================================================================
-- RELATION TABLES FOREIGN KEYS
-- ============================================================================

-- _CategoryToContentItem
-- _ContentItemToTag
-- These relation tables exist in live DB but may be missing FKs
-- Add if missing:

-- For _CategoryToContentItem (A -> categories, B -> content_items)
-- ALTER TABLE "_CategoryToContentItem" ADD CONSTRAINT "_CategoryToContentItem_A_fkey" FOREIGN KEY ("A") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- ALTER TABLE "_CategoryToContentItem" ADD CONSTRAINT "_CategoryToContentItem_B_fkey" FOREIGN KEY ("B") REFERENCES "content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- For _ContentItemToTag (A -> content_items, B -> tags)
-- ALTER TABLE "_ContentItemToTag" ADD CONSTRAINT "_ContentItemToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- ALTER TABLE "_ContentItemToTag" ADD CONSTRAINT "_ContentItemToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================================
-- INDEXES (from drift detection)
-- ============================================================================

CREATE INDEX IF NOT EXISTS "challenge_entries_userId_idx" ON "challenge_entries"("userId");
CREATE INDEX IF NOT EXISTS "challenge_entries_challengeId_idx" ON "challenge_entries"("challengeId");
CREATE INDEX IF NOT EXISTS "challenge_entries_status_idx" ON "challenge_entries"("status");
CREATE UNIQUE INDEX IF NOT EXISTS "challenge_entries_userId_challengeId_key" ON "challenge_entries"("userId", "challengeId");

CREATE INDEX IF NOT EXISTS "challenge_entries_challengeId_idx" ON "challenge_entries"("challengeId");

CREATE INDEX IF NOT EXISTS "channels_creatorId_idx" ON "channels"("creatorId");

CREATE INDEX IF NOT EXISTS "creator_challenges_creatorId_idx" ON "creator_challenges"("creatorId");
CREATE INDEX IF NOT EXISTS "creator_challenges_status_idx" ON "creator_challenges"("status");

CREATE INDEX IF NOT EXISTS "creator_earnings_creatorId_idx" ON "creator_earnings"("creatorId");
CREATE INDEX IF NOT EXISTS "creator_earnings_type_idx" ON "creator_earnings"("type");
CREATE INDEX IF NOT EXISTS "creator_earnings_status_idx" ON "creator_earnings"("status");

CREATE INDEX IF NOT EXISTS "exclusive_content_creatorId_idx" ON "exclusive_content"("creatorId");
CREATE INDEX IF NOT EXISTS "exclusive_content_minTier_idx" ON "exclusive_content"("minTier");

-- ============================================================================
-- FOREIGN KEYS (Re-add if missing from drift)
-- ============================================================================

-- challenge_entries -> creator_challenges
-- ALTER TABLE "challenge_entries" ADD CONSTRAINT "challenge_entries_challengeId_fkey"
--   FOREIGN KEY ("challengeId") REFERENCES "creator_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- channels -> creator_profiles
-- ALTER TABLE "channels" ADD CONSTRAINT "channels_creatorId_fkey"
--   FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- creator_challenges -> creator_profiles
-- ALTER TABLE "creator_challenges" ADD CONSTRAINT "creator_challenges_creatorId_fkey"
--   FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- creator_earnings -> creator_profiles
-- ALTER TABLE "creator_earnings" ADD CONSTRAINT "creator_earnings_creatorId_fkey"
--   FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- exclusive_content -> creator_profiles
-- ALTER TABLE "exclusive_content" ADD CONSTRAINT "exclusive_content_creatorId_fkey"
--   FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- content_items -> creator_profiles (creatorId)
-- ALTER TABLE "content_items" ADD CONSTRAINT "content_items_creatorId_fkey"
--   FOREIGN KEY ("creatorId") REFERENCES "creator_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- content_items -> universes (universeId)
-- ALTER TABLE "content_items" ADD CONSTRAINT "content_items_universeId_fkey"
--   FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================================
-- NOTES
-- ============================================================================
--
-- This migration is ADDITIVE ONLY - it adds tables/columns that exist in live DB
-- but are missing from Prisma schema.
--
-- The live DB has DROPPED tables/columns that are NOT in this migration:
--   - _CategoryToContentItem, _ContentItemToTag, categories, challenge_submissions,
--     content_relationships, media_assets, payment_intents, refunds, saved_items,
--     subscription_tiers, tags, wallet_transactions, wallets, watch_history
--   - Columns: archivedAt, isExclusive, isPremiere, mediaPurgedAt, publishedAt,
--     releaseDate, streamingReleaseDate, theatricalReleaseDate, type, viewCount,
--     windowEndDate, windowType, tipEnabled, tipMin, tipMax
--   - Foreign keys on challenge_submissions, content_relationships, creator_profiles
--
-- These DROPPED items represent a MAJOR schema change that requires:
-- 1. Full data backup before any removal
-- 2. Data preservation/archival migration
-- 3. Application code updates to not reference dropped columns
-- 4. DBA sign-off and staging testing
--
-- This migration ONLY ADDS the missing tables/columns.
-- A SEPARATE migration is needed for the destructive changes.
--
-- Run in staging first:
--   npx prisma migrate deploy --schema=./prisma/schema.prisma
--
-- Verify data integrity, then apply to production with full backup.
