-- CreateTable
CREATE TABLE "TopBarMessage" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL DEFAULT '',
    "icon" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TopBarMessage_pkey" PRIMARY KEY ("id")
);

-- The four messages the site showed when the bar moved into the database
-- (src/components/announcement-bar.tsx before admin milestone 2f), verbatim.
INSERT INTO "TopBarMessage" ("id", "label", "href", "icon", "position") VALUES
  ('topbar-herbs-and-spices', 'Shree Ganesh Herbs & Spices', '/range?department=herbs-and-spices', 'sprout', 0),
  ('topbar-snacks', 'Traditional Amdavadi Snacks', '/range?department=snacks', 'cookie', 1),
  ('topbar-pickles', 'Shree Ganesh Pickles & Chutneys', '/range?department=pickles', 'jar', 2),
  ('topbar-oils-and-ghee', 'Pure Ghee & Cold Pressed Oil', '/range?department=oils-and-ghee', 'droplet', 3);
