import type { Product } from "@/data/catalog";

/**
 * What the site shows today, gathered from the code-based catalogue: the
 * Shopify import with the client's overrides applied, the house brands, the
 * departments with their final cover photos, and the speciality rows with the
 * products currently picked for them.
 */
export type CatalogSource = {
  products: Product[];
  houseBrands: { name: string; slug: string; logo: string | null; bg: string; blurb: string }[];
  departments: { name: string; slug: string; image: string }[];
  specialities: { title: string; blurb: string; department: string; handles: string[] }[];
};

export type ProductSeed = {
  handle: string;
  title: string;
  rawTitle: string;
  brandSlug: string;
  departmentSlugs: string[];
  size: string | null;
  unitsPerCarton: number | null;
  description: string;
  imageUrl: string | null;
};

export type BrandSeed = {
  name: string;
  slug: string;
  isHouseBrand: boolean;
  logoUrl: string | null;
  logoBackground: string;
  blurb: string;
  position: number;
};

export type DepartmentSeed = {
  name: string;
  slug: string;
  imageUrl: string;
  position: number;
};

export type SpecialitySeed = {
  title: string;
  blurb: string;
  departmentSlug: string;
  position: number;
  productHandles: string[];
};

export type CatalogSeed = {
  brands: BrandSeed[];
  departments: DepartmentSeed[];
  products: ProductSeed[];
  specialities: SpecialitySeed[];
};

/** The logo-well colour for brands without one of their own. */
const DEFAULT_LOGO_BACKGROUND = "#FFF8EE";

/** "Herbs & Spices" → "herbs-and-spices". */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Turns today's code-based catalogue into rows for the database (spec:
 * Migration). Pure, so the move can be checked product by product before a
 * single row is written.
 */
export function buildCatalogSeed(source: CatalogSource): CatalogSeed {
  // House brands first, in the site's order; then every other brand a product
  // carries, once, in the order it is first met.
  const brands: BrandSeed[] = source.houseBrands.map((b) => ({
    name: b.name,
    slug: b.slug,
    isHouseBrand: true,
    logoUrl: b.logo,
    logoBackground: b.bg,
    blurb: b.blurb,
    position: 0,
  }));
  // Shopify spells some brands two ways ("Dabur", "dabur"). Names that differ
  // only in capitals are one brand, spelled the way most products spell it.
  const spellings = new Map<string, Map<string, number>>();
  for (const p of source.products) {
    const key = p.brand.toLowerCase();
    const counts = spellings.get(key) ?? new Map<string, number>();
    counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    spellings.set(key, counts);
  }
  const canonical = (name: string): string => {
    const house = brands.find((b) => b.name.toLowerCase() === name.toLowerCase());
    if (house) return house.name;
    let best = name;
    let bestCount = 0;
    for (const [spelling, count] of spellings.get(name.toLowerCase()) ?? []) {
      if (count > bestCount) [best, bestCount] = [spelling, count];
    }
    return best;
  };

  const slugByName = new Map(brands.map((b) => [b.name, b.slug]));
  const nameBySlug = new Map(brands.map((b) => [b.slug, b.name]));
  for (const product of source.products) {
    const p = { ...product, brand: canonical(product.brand) };
    if (slugByName.has(p.brand)) continue;
    const taken = nameBySlug.get(slugify(p.brand));
    if (taken) {
      throw new Error(`Brands "${taken}" and "${p.brand}" would share the address "${slugify(p.brand)}"`);
    }
    nameBySlug.set(slugify(p.brand), p.brand);
    const brand: BrandSeed = {
      name: p.brand,
      slug: slugify(p.brand),
      isHouseBrand: false,
      logoUrl: null,
      logoBackground: DEFAULT_LOGO_BACKGROUND,
      blurb: "",
      position: 0,
    };
    brands.push(brand);
    slugByName.set(brand.name, brand.slug);
  }
  brands.forEach((b, i) => (b.position = i));

  const departments = source.departments.map((d, position) => ({
    name: d.name,
    slug: d.slug,
    imageUrl: d.image,
    position,
  }));
  const departmentSlugs = new Set(departments.map((d) => d.slug));
  for (const p of source.products) {
    for (const slug of p.departments) {
      if (!departmentSlugs.has(slug)) {
        throw new Error(`Product "${p.handle}" is filed under unknown department "${slug}"`);
      }
    }
  }

  const handles = new Set(source.products.map((p) => p.handle));
  const specialities = source.specialities.map((row, position) => {
    for (const handle of row.handles) {
      if (!handles.has(handle)) {
        throw new Error(`Speciality row "${row.title}" names unknown product "${handle}"`);
      }
    }
    return {
      title: row.title,
      blurb: row.blurb,
      departmentSlug: row.department,
      position,
      productHandles: row.handles,
    };
  });

  return {
    brands,
    departments,
    specialities,
    products: source.products.map((p) => ({
      handle: p.handle,
      title: p.title,
      rawTitle: p.rawTitle,
      brandSlug: slugByName.get(canonical(p.brand))!,
      departmentSlugs: p.departments,
      size: p.size,
      unitsPerCarton: p.unitsPerCarton,
      description: p.description,
      imageUrl: p.image,
    })),
  };
}
