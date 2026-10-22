import type { Product } from "@/data/catalog";

const ROW = 4;

export type ShowcaseOptions = {
  /** How many products the row holds. */
  limit?: number;
  /** Only this brand's lines, e.g. the Amdavadi frozen snacks row. */
  brand?: string;
};

/**
 * The products for one home-page showcase row.
 *
 * House-brand lines only, and only those with a real photograph, since the row
 * is there to show the product. Each title appears once, so the row reads as a
 * spread of the range rather than one line in four pack sizes. Lines matching
 * `prefer` fill the row first: in catalogue order for one pattern, in the
 * list's order for a list. The rest of the department only tops it up if too
 * few match. `brand` narrows the row to one brand; a row with no lines at all
 * is the page's cue to show "coming soon" instead.
 *
 * `prefer` matters: the imported catalogue marks some third-party lines as
 * house brand (Century masalas, Aji No Moto, Tata Salt), so a row left to
 * catalogue order alone can lead with products Shree Ganesh does not make.
 */
export function pickShowcase(
  products: Product[],
  department: string,
  prefer: RegExp | readonly RegExp[] | null,
  { limit = ROW, brand }: ShowcaseOptions = {},
): Product[] {
  const seen = new Set<string>();
  const pool: Product[] = [];
  for (const p of products) {
    if (!p.isHouseBrand || !p.image || !p.departments.includes(department)) {
      continue;
    }
    if (brand !== undefined && p.brand !== brand) continue;
    if (seen.has(p.title)) continue;
    seen.add(p.title);
    pool.push(p);
  }

  // A single pattern keeps catalogue order; a list leads in the list's order.
  const patterns = prefer === null ? [] : Array.isArray(prefer) ? prefer : [prefer];
  const preferred: Product[] = [];
  for (const pattern of patterns) {
    for (const p of pool) {
      if (pattern.test(p.title) && !preferred.includes(p)) preferred.push(p);
    }
  }
  const others = pool.filter((p) => !preferred.includes(p));

  return [...preferred, ...others].slice(0, limit);
}
