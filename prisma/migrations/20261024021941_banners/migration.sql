-- CreateTable
CREATE TABLE "Banner" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "href" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
);

-- The four banners the slider showed before milestone 4 (banner-slider.tsx),
-- moved here once; from now on staff manage them in the admin.
INSERT INTO "Banner" ("id", "imageUrl", "alt", "href", "position") VALUES
  ('banner-herbs-and-spices', '/banners/masala-lineup.webp', 'Shree Ganesh spice packets: Kashmiri chilli, chilli, turmeric, coriander and coriander-cumin powders, with whole spices', '/range?department=herbs-and-spices', 0),
  ('banner-pickles', '/banners/pickle-range.webp', 'Authentic pickle made by Shree Ganesh: mixed, green chilli, gorkeri, mango, kerda and thokku mango pickles', '/range?department=pickles', 1),
  ('banner-snacks', '/banners/snack-range.webp', 'Anytime ready to munch: Shree Ganesh khari and khakhra, and Amdavadi fafda, gathiya, sing bhujiya and sev', '/range?department=snacks', 2),
  ('banner-sweets', '/banners/sweets-range.webp', 'Vipul Dudhiya Sweets range: moong dal halwa, motichur laddu, kaju katli, mohanthal, kaju roll and more', '/range?department=sweets-and-desserts', 3);
