import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { slugify } from "@/lib/catalog-seed";
import { prisma } from "@/lib/db";
import type { ProductInput } from "@/lib/product-input";

/**
 * The admin's reads and writes of products. Callers (Server Actions) check
 * the session with requireStaff() first and refresh the public catalogue's
 * cache tag after a write.
 */

export const ADMIN_PAGE_SIZE = 40;

export const ADMIN_FILTERS = {
  all: "All products",
  "no-photo": "No photo",
  "no-price": "No price",
  hidden: "Hidden",
} as const;
export type AdminFilter = keyof typeof ADMIN_FILTERS;

export async function searchAdminProducts({
  q,
  filter,
  department,
  page,
}: {
  q: string;
  filter: AdminFilter;
  department: string;
  page: number;
}) {
  const and: Prisma.ProductWhereInput[] = [];
  if (q) {
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { rawTitle: { contains: q, mode: "insensitive" } },
        { handle: { contains: q.toLowerCase() } },
      ],
    });
  }
  if (filter === "no-photo") and.push({ imageUrl: null });
  if (filter === "no-price") and.push({ unitPriceCents: null, cartonPriceCents: null });
  if (filter === "hidden") and.push({ hidden: true });
  if (department) and.push({ departments: { some: { slug: department } } });
  const where: Prisma.ProductWhereInput = { AND: and };

  const total = await prisma.product.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const rows = await prisma.product.findMany({
    where,
    orderBy: [{ title: "asc" }, { handle: "asc" }],
    skip: (current - 1) * ADMIN_PAGE_SIZE,
    take: ADMIN_PAGE_SIZE,
    include: { brand: { select: { name: true } } },
  });
  return { total, page: current, pageCount, rows };
}

export async function getAdminProduct(handle: string) {
  return prisma.product.findUnique({
    where: { handle },
    include: { departments: { select: { id: true } }, brand: { select: { name: true } } },
  });
}

/** Brands and departments for the form's pickers. House brands first. */
export async function getProductFormOptions() {
  const [brands, departments] = await Promise.all([
    prisma.brand.findMany({ orderBy: [{ isHouseBrand: "desc" }, { name: "asc" }], select: { id: true, name: true } }),
    prisma.department.findMany({ orderBy: { position: "asc" }, select: { id: true, name: true } }),
  ]);
  return { brands, departments };
}

/** In the supplier's own form ("Khakhra Methi 200gx25"), so the carton code stays searchable. */
function rawTitleOf(input: ProductInput): string {
  const pack = `${input.size ?? ""}${input.unitsPerCarton ? `x${input.unitsPerCarton}` : ""}`;
  return pack ? `${input.title} ${pack}` : input.title;
}

/**
 * Saves an existing product. Its handle (its web address) never changes. The
 * supplier's title (rawTitle, used by search) is only rewritten when the name
 * or pack size actually changes, so a price edit keeps "300gx20" searchable.
 */
export async function updateProduct(handle: string, input: ProductInput): Promise<void> {
  const current = await prisma.product.findUniqueOrThrow({ where: { handle }, select: { title: true, size: true } });
  const renamed = current.title !== input.title || current.size !== input.size;
  await prisma.product.update({
    where: { handle },
    data: {
      title: input.title,
      ...(renamed ? { rawTitle: rawTitleOf(input) } : {}),
      brandId: input.brandId,
      departments: { set: input.departmentIds.map((id) => ({ id })) },
      size: input.size,
      unitsPerCarton: input.unitsPerCarton,
      description: input.description,
      unitPriceCents: input.unitPriceCents,
      cartonPriceCents: input.cartonPriceCents,
      hidden: input.hidden,
    },
  });
}

/** Adds a product and returns its new handle: name and size, made unique. */
export async function createProduct(input: ProductInput): Promise<string> {
  const base = slugify(rawTitleOf(input)) || "product";
  let handle = base;
  for (let n = 2; await prisma.product.findUnique({ where: { handle }, select: { id: true } }); n++) {
    handle = `${base}-${n}`;
  }
  await prisma.product.create({
    data: {
      handle,
      title: input.title,
      rawTitle: rawTitleOf(input),
      brandId: input.brandId,
      departments: { connect: input.departmentIds.map((id) => ({ id })) },
      size: input.size,
      unitsPerCarton: input.unitsPerCarton,
      description: input.description,
      unitPriceCents: input.unitPriceCents,
      cartonPriceCents: input.cartonPriceCents,
      hidden: input.hidden,
    },
  });
  return handle;
}

export async function deleteProduct(handle: string): Promise<void> {
  await prisma.product.delete({ where: { handle } });
}

export async function setProductImage(handle: string, imageUrl: string | null): Promise<void> {
  await prisma.product.update({ where: { handle }, data: { imageUrl } });
}
