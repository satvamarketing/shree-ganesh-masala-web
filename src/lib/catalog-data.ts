import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Brand } from "@/data/brands";
import type { Product } from "@/data/catalog";
import type { Department } from "@/data/departments";
import { prisma } from "@/lib/db";
import type { ProductPrices } from "@/lib/prices";

/**
 * The public site's reads of the catalogue (spec: Freshness).
 *
 * Every read is cached under one tag, CATALOG_TAG. An admin save that changes
 * the catalogue calls updateTag(CATALOG_TAG), so the next visitor sees the
 * change within seconds; nothing is rebuilt. The shapes returned
 * match what the site used before the database, so pages and the tested
 * search and filter logic did not change.
 *
 * Hidden products never leave this module.
 */
export const CATALOG_TAG = "catalog";

/**
 * Cached until staff change something (admin saves call updateTag, so edits
 * show within seconds), with a once-a-day refresh as a backstop. Next.js's
 * page cache (16.2 and 16.4) stamps a page when it finishes rendering, so a
 * page that began rendering just before a save and finished just after it
 * counts as newer than the save and keeps the old content (reproduced: three
 * quick row moves left the home page one move behind until the next save).
 * The backstop bounds that rare case to a day; saving again fixes it at once.
 *
 * It was one minute until 2026-12-04. With crawlers walking ~1,200 product
 * pages, every page re-read the database (the whole catalogue, ~0.6-1 MB)
 * once a minute and exhausted the free Postgres plan's quota within a day.
 */
export const PUBLIC_CACHE_LIFE = { stale: 60, revalidate: 60 * 60 * 24, expire: 60 * 60 * 24 * 30 };

function cached() {
  cacheLife(PUBLIC_CACHE_LIFE);
  cacheTag(CATALOG_TAG);
}

const productInclude = {
  brand: { select: { name: true, isHouseBrand: true } },
  departments: { select: { slug: true }, orderBy: { slug: "asc" as const } },
};

/** A product as the public site shows it: the catalogue's fields and its prices. */
export type ShopProduct = Product & ProductPrices;

type ProductRow = Awaited<ReturnType<typeof prisma.product.findFirstOrThrow<{ include: typeof productInclude }>>>;

function toProduct(row: ProductRow): ShopProduct {
  return {
    handle: row.handle,
    title: row.title,
    rawTitle: row.rawTitle,
    brand: row.brand.name,
    isHouseBrand: row.brand.isHouseBrand,
    departments: row.departments.map((d) => d.slug),
    size: row.size,
    unitsPerCarton: row.unitsPerCarton,
    image: row.imageUrl,
    description: row.description,
    unitPriceCents: row.unitPriceCents,
    cartonPriceCents: row.cartonPriceCents,
  };
}

/**
 * Every visible product, alphabetical by title. Sorted here rather than by the
 * database: Postgres collations differ between hosts (one ignores spaces,
 * putting "Golden" before "Gold Kharek"), and this is the order the site has
 * always used.
 */
export async function getProducts(): Promise<ShopProduct[]> {
  "use cache";
  cached();
  const rows = await prisma.product.findMany({ where: { hidden: false }, include: productInclude });
  return rows
    .map(toProduct)
    .sort((a, b) => a.title.localeCompare(b.title) || a.handle.localeCompare(b.handle));
}

export async function getProduct(handle: string): Promise<ShopProduct | null> {
  "use cache";
  cached();
  const row = await prisma.product.findFirst({
    where: { handle, hidden: false },
    include: productInclude,
  });
  return row ? toProduct(row) : null;
}

/** Departments in order, each with its count of visible products. */
export async function getDepartments(): Promise<Department[]> {
  "use cache";
  cached();
  const rows = await prisma.department.findMany({
    orderBy: { position: "asc" },
    include: { _count: { select: { products: { where: { hidden: false } } } } },
  });
  // A department appears once it has a product visitors can see; a new or
  // emptied one stays out of the departments page and the range filter.
  return rows
    .map((d) => ({ name: d.name, slug: d.slug, image: d.imageUrl, count: d._count.products }))
    .filter((d) => d.count > 0);
}

/** The client's own brands, in order, for logo tiles and brand cards. */
export async function getHouseBrands(): Promise<Brand[]> {
  "use cache";
  cached();
  const rows = await prisma.brand.findMany({ where: { isHouseBrand: true }, orderBy: { position: "asc" } });
  return rows.map((b) => ({ name: b.name, slug: b.slug, logo: b.logoUrl, bg: b.logoBackground, blurb: b.blurb }));
}

export type SpecialityRow = {
  id: string;
  title: string;
  blurb: string;
  /** Where "View all" goes. */
  department: string | null;
  /** In the order staff chose; empty means "coming soon". */
  items: ShopProduct[];
};

/** The home page's "Our Specialities" rows, with their visible products. */
export async function getSpecialities(): Promise<SpecialityRow[]> {
  "use cache";
  cached();
  const rows = await prisma.specialityRow.findMany({
    orderBy: { position: "asc" },
    include: {
      department: { select: { slug: true } },
      items: {
        where: { product: { hidden: false } },
        orderBy: { position: "asc" },
        include: { product: { include: productInclude } },
      },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    blurb: r.blurb,
    department: r.department?.slug ?? null,
    items: r.items.map((i) => toProduct(i.product)),
  }));
}
