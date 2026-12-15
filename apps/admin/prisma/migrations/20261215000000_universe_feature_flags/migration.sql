-- Add universe_feature_flags table for feature flag management
-- Also create universes table which may be missing from the admin database

-- First, create universes table if it doesn't exist
CREATE TABLE IF NOT EXISTS "universes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "color" TEXT,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "universes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "universes_name_key" UNIQUE ("name")
);

CREATE INDEX IF NOT EXISTS "universes_isEnabled_idx" ON "universes"("isEnabled");
CREATE INDEX IF NOT EXISTS "universes_sortOrder_idx" ON "universes"("sortOrder");

-- Create universe_feature_flags table
CREATE TABLE "universe_feature_flags" (
    "id" TEXT NOT NULL,
    "universeId" TEXT NOT NULL,
    "featureKey" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "universe_feature_flags_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "universe_feature_flags_universeId_featureKey_key" UNIQUE ("universeId", "featureKey")
);

CREATE INDEX "universe_feature_flags_universeId_idx" ON "universe_feature_flags"("universeId");
CREATE INDEX "universe_feature_flags_featureKey_idx" ON "universe_feature_flags"("featureKey");

-- Add foreign key constraint - universe_feature_flags references universes
-- Do this conditionally in case universes table was just created above
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = 'universe_feature_flags' AND c.relkind = 'r'
    ) AND EXISTS (
        SELECT 1 FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relname = 'universes' AND c.relkind = 'r'
    ) THEN
        ALTER TABLE "universe_feature_flags"
            ADD CONSTRAINT "universe_feature_flags_universeId_fkey"
            FOREIGN KEY ("universeId") REFERENCES "universes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$$;