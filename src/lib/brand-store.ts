import "server-only";
import { slugify } from "@/lib/catalog-seed";
import { prisma } from "@/lib/db";
import { TaxonomyError } from "@/lib/department-store";

export type BrandInput = { name: string; blurb: string; isHouseBrand: boolean };

/** The shop's own brands first (in their site order), then the rest by name. */
export async function listBrands() {
  const rows = await prisma.brand.findMany({
    orderBy: [{ isHouseBrand: "desc" }, { position: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true } },
      products: { where: { hidden: false }, select: { id: true } },
    },
  });
  const brands = rows.map((b) => ({
    id: b.id,
    name: b.name,
    isHouseBrand: b.isHouseBrand,
    logoUrl: b.logoUrl,
    products: b._count.products,
    visibleProducts: b.products.length,
  }));
  return {
    own: brands.filter((b) => b.isHouseBrand),
    others: brands.filter((b) => !b.isHouseBrand).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function getBrand(id: string) {
  const b = await prisma.brand.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
  return b && { id: b.id, name: b.name, blurb: b.blurb, isHouseBrand: b.isHouseBrand, logoUrl: b.logoUrl, products: b._count.products };
}

export function readBrandName(value: unknown): { ok: true; name: string } | { ok: false; error: string } {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, error: "Give the brand a name." };
  if (name.length > 40) return { ok: false, error: "Keep the name under 40 characters." };
  return { ok: true, name };
}

export function readBrandForm(input: { name: unknown; blurb: unknown; isHouseBrand: unknown }):
  | { ok: true; data: BrandInput }
  | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = readBrandName(input.name);
  if (!name.ok) errors.name = name.error;
  const blurb = String(input.blurb ?? "").trim();
  if (blurb.length > 160) errors.blurb = "Keep the description under 160 characters.";
  if (!name.ok || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name: name.name, blurb, isHouseBrand: input.isHouseBrand === true } };
}

/** Brand names differing only in capitals (Dabur and dabur) were merged once; keep it that way. */
async function assertNameFree(name: string, exceptId?: string) {
  const clash = await prisma.brand.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    select: { name: true },
  });
  if (clash) throw new TaxonomyError(`There is already a brand called “${clash.name}”.`);
}

export async function createBrand(name: string): Promise<string> {
  await assertNameFree(name);
  const base = slugify(name) || "brand";
  let slug = base;
  for (let n = 2; await prisma.brand.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;
  const created = await prisma.brand.create({ data: { name, slug } });
  return created.id;
}

export async function updateBrand(id: string, input: BrandInput): Promise<void> {
  await assertNameFree(input.name, id);
  const before = await prisma.brand.findUniqueOrThrow({ where: { id }, select: { isHouseBrand: true } });
  // Joining the shop's own brands puts it last among them.
  let position: number | undefined;
  if (input.isHouseBrand && !before.isHouseBrand) {
    const last = await prisma.brand.aggregate({ where: { isHouseBrand: true }, _max: { position: true } });
    position = (last._max.position ?? -1) + 1;
  }
  await prisma.brand.update({
    where: { id },
    data: { name: input.name, blurb: input.blurb, isHouseBrand: input.isHouseBrand, ...(position !== undefined ? { position } : {}) },
  });
}

export async function setBrandLogo(id: string, url: string | null): Promise<void> {
  await prisma.brand.update({ where: { id }, data: { logoUrl: url } });
}

export async function deleteBrand(id: string): Promise<void> {
  const products = await prisma.product.count({ where: { brandId: id } });
  if (products > 0) {
    throw new TaxonomyError(`${products} ${products === 1 ? "product uses" : "products use"} this brand. Change their brand first.`);
  }
  await prisma.brand.delete({ where: { id } });
}
