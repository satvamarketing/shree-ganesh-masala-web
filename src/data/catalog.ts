import raw from "./catalog.json";
import { applyCatalogOverrides } from "@/lib/catalog-overrides";
import { brands } from "./brands";
import { clientOverrides } from "./catalog-overrides";
import { departments as importedDepartments } from "./departments";

export type Product = {
  handle: string;
  title: string;
  rawTitle: string;
  brand: string;
  isHouseBrand: boolean;
  departments: string[];
  size: string | null;
  unitsPerCarton: number | null;
  image: string | null;
  description: string;
};

/**
 * The Shopify import with the client's corrections applied on top: their own
 * photos, brands read off their packs, and products the import lacks. See
 * scripts/build-client-photos.mjs.
 */
export const products = applyCatalogOverrides(raw as Product[], {
  ...clientOverrides,
  houseBrands: brands.map((b) => b.name),
});

/**
 * Departments with their product counts taken from `products`, not from the
 * generated departments.ts, whose counts only know about the raw import.
 */
export const departments = importedDepartments.map((d) => ({
  ...d,
  count: products.filter((p) => p.departments.includes(d.slug)).length,
}));

export function productByHandle(handle: string): Product | undefined {
  return products.find((p) => p.handle === handle);
}
