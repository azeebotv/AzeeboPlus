-- Merchandise store admin tables (products + orders).
CREATE TABLE IF NOT EXISTS "merch_products" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "priceNgn" INTEGER NOT NULL DEFAULT 0,
    "priceCoins" INTEGER,
    "images" JSONB NOT NULL DEFAULT '[]',
    "category" TEXT NOT NULL DEFAULT 'Apparel',
    "universe" TEXT,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "merch_products_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "merch_orders" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userName" TEXT,
    "userEmail" TEXT,
    "items" JSONB NOT NULL DEFAULT '[]',
    "totalAmountNgn" INTEGER NOT NULL DEFAULT 0,
    "totalAmountCoins" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "shippingAddress" JSONB,
    "trackingNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "merch_orders_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "merch_orders_orderNumber_key" ON "merch_orders"("orderNumber");
CREATE INDEX IF NOT EXISTS "merch_orders_status_idx" ON "merch_orders"("status");
