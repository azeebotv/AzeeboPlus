-- Add the implicit many-to-many junction tables for ContentItem <-> Category
-- and ContentItem <-> Tag. These relations are declared in schema.prisma but
-- were missing from the admin migrations, so every query that includes
-- categories or tags failed with "table _CategoryToContentItem does not exist".
-- IF NOT EXISTS keeps this safe for databases where the tables already exist.

CREATE TABLE IF NOT EXISTS "_CategoryToContentItem" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "_CategoryToContentItem_AB_unique" ON "_CategoryToContentItem"("A", "B");
CREATE INDEX IF NOT EXISTS "_CategoryToContentItem_B_index" ON "_CategoryToContentItem"("B");

ALTER TABLE "_CategoryToContentItem" DROP CONSTRAINT IF EXISTS "_CategoryToContentItem_A_fkey";
ALTER TABLE "_CategoryToContentItem" ADD CONSTRAINT "_CategoryToContentItem_A_fkey" FOREIGN KEY ("A") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_CategoryToContentItem" DROP CONSTRAINT IF EXISTS "_CategoryToContentItem_B_fkey";
ALTER TABLE "_CategoryToContentItem" ADD CONSTRAINT "_CategoryToContentItem_B_fkey" FOREIGN KEY ("B") REFERENCES "content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "_ContentItemToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "_ContentItemToTag_AB_unique" ON "_ContentItemToTag"("A", "B");
CREATE INDEX IF NOT EXISTS "_ContentItemToTag_B_index" ON "_ContentItemToTag"("B");

ALTER TABLE "_ContentItemToTag" DROP CONSTRAINT IF EXISTS "_ContentItemToTag_A_fkey";
ALTER TABLE "_ContentItemToTag" ADD CONSTRAINT "_ContentItemToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "content_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ContentItemToTag" DROP CONSTRAINT IF EXISTS "_ContentItemToTag_B_fkey";
ALTER TABLE "_ContentItemToTag" ADD CONSTRAINT "_ContentItemToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
