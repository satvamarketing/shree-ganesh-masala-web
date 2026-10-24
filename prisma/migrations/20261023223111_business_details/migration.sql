-- CreateTable
CREATE TABLE "BusinessDetails" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "street" TEXT NOT NULL,
    "suburb" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "openDays" TEXT NOT NULL,
    "opensAt" TEXT NOT NULL,
    "closesAt" TEXT NOT NULL,
    "gstNote" TEXT NOT NULL,
    "abn" TEXT NOT NULL DEFAULT '',
    "facebook" TEXT NOT NULL DEFAULT '',
    "instagram" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessDetails_pkey" PRIMARY KEY ("id")
);

-- The details the site showed before milestone 4 (src/data/site.ts), moved
-- here once; from now on staff edit them in the admin.
INSERT INTO "BusinessDetails" ("id", "phone", "email", "street", "suburb", "state", "postcode", "openDays", "opensAt", "closesAt", "gstNote", "abn", "facebook", "instagram", "updatedAt")
VALUES (1, '0490 729 900', 'info@shreeganesh.com.au', 'Shed 3/32 Success St', 'Acacia Ridge', 'QLD', '4110', 'mon,tue,wed,thu,fri', '10:00', '15:30', 'Prices include GST where applicable.', '', '', '', CURRENT_TIMESTAMP);
