import type { Product } from "@/data/catalog";

/** A product the client sent a photo for that the import does not have. */
export type AddedProduct = {
  title: string;
  size?: string | null;
  unitsPerCarton?: number | null;
  brand: string;
  departments: string[];
  image: string;
  description?: string;
};

export type CatalogOverrides = {
  /** handle → image path, for photos the client supplied. */
  images: Record<string, string>;
  /** handle → brand, where the client's pack shows the importer got it wrong. */
  brands: Record<string, string>;
  /** Products the import does not have, appended after it. */
  added: AddedProduct[];
  /** The client's own brands; a product of one of these is a house-brand line. */
  houseBrands: readonly string[];
};

/** "Premium Chilli Powder" + "500g" → "premium-chilli-powder-500g". */
function handleFor(title: string, size: string | null): string {
  return `${title} ${size ?? ""}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Applies the client's corrections on top of the imported catalogue.
 *
 * The catalogue is regenerated from Shopify, so a correction written straight
 * into catalog.json would be wiped by the next import. Corrections live in
 * src/data/catalog-overrides.ts instead and are applied here, every time.
 */
export function applyCatalogOverrides(
  products: Product[],
  overrides: CatalogOverrides,
): Product[] {
  // A correction that matches nothing is a typo, or a product Shopify dropped.
  // Either way, fail the build rather than ship a silently ignored fix.
  const known = new Set(products.map((p) => p.handle));
  for (const handle of [...Object.keys(overrides.images), ...Object.keys(overrides.brands)]) {
    if (!known.has(handle)) {
      throw new Error(`Catalogue override for unknown product "${handle}"`);
    }
  }

  const corrected = products.map((p) => {
    const image = overrides.images[p.handle] ?? p.image;
    const brand = overrides.brands[p.handle] ?? p.brand;
    // Derived from the brand, as the importer does, so the two never disagree.
    const isHouseBrand = overrides.houseBrands.includes(brand);
    return { ...p, image, brand, isHouseBrand };
  });

  const added = overrides.added.map((a): Product => {
    const size = a.size ?? null;
    return {
      handle: handleFor(a.title, size),
      title: a.title,
      rawTitle: size ? `${a.title} ${size}` : a.title,
      brand: a.brand,
      isHouseBrand: overrides.houseBrands.includes(a.brand),
      departments: a.departments,
      size,
      unitsPerCarton: a.unitsPerCarton ?? null,
      image: a.image,
      description: a.description ?? "",
    };
  });

  for (const p of added) {
    if (known.has(p.handle)) {
      throw new Error(`Added product "${p.handle}" clashes with an imported product`);
    }
    known.add(p.handle);
  }

  return [...corrected, ...added];
}
