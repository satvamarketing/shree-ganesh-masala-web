import "server-only";
import { prisma } from "@/lib/db";
import type { SpecialityInput } from "@/lib/speciality-input";

/** A product as the row editor shows it. */
export type RowProduct = {
  id: string;
  handle: string;
  title: string;
  size: string | null;
  imageUrl: string | null;
  hidden: boolean;
};

const rowProductSelect = { id: true, handle: true, title: true, size: true, imageUrl: true, hidden: true } as const;

export async function listSpecialityRows() {
  const rows = await prisma.specialityRow.findMany({
    orderBy: { position: "asc" },
    include: {
      department: { select: { name: true } },
      items: { select: { product: { select: { hidden: true } } } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    blurb: r.blurb,
    department: r.department?.name ?? null,
    products: r.items.length,
    // Hidden products are left out on the site, so a row of only hidden
    // products shows "Coming soon" there; staff should know that.
    visibleProducts: r.items.filter((i) => !i.product.hidden).length,
  }));
}

export async function getSpecialityRow(id: string) {
  const row = await prisma.specialityRow.findUnique({
    where: { id },
    include: { items: { orderBy: { position: "asc" }, include: { product: { select: rowProductSelect } } } },
  });
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    blurb: row.blurb,
    departmentId: row.departmentId,
    products: row.items.map((i) => i.product as RowProduct),
  };
}

export async function getDepartmentOptions() {
  return prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
}

/** Products whose name or handle contains the search, for adding to a row. */
export async function findRowProducts(query: string): Promise<RowProduct[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  return prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { handle: { contains: q.replace(/\s+/g, "-"), mode: "insensitive" } },
      ],
    },
    orderBy: [{ hidden: "asc" }, { title: "asc" }],
    take: 12,
    select: rowProductSelect,
  });
}

export class SpecialityError extends Error {}

async function check(input: SpecialityInput) {
  if (input.departmentId) {
    const found = await prisma.department.count({ where: { id: input.departmentId } });
    if (!found) throw new SpecialityError("That department no longer exists. Choose another.");
  }
  const found = await prisma.product.count({ where: { id: { in: input.productIds } } });
  if (found !== input.productIds.length) {
    throw new SpecialityError("A product in the row was deleted meanwhile. Reload the page and check the row.");
  }
}

const itemsFor = (productIds: string[]) => productIds.map((productId, position) => ({ productId, position }));

/** Saves a row's title, subtitle, link and products (replacing the list). */
export async function updateSpecialityRow(id: string, input: SpecialityInput): Promise<void> {
  await check(input);
  await prisma.$transaction([
    prisma.specialityItem.deleteMany({ where: { rowId: id } }),
    prisma.specialityRow.update({
      where: { id },
      data: {
        title: input.title,
        blurb: input.blurb,
        departmentId: input.departmentId,
        items: { create: itemsFor(input.productIds) },
      },
    }),
  ]);
}

/** Adds a row at the bottom of the home page section. */
export async function createSpecialityRow(input: SpecialityInput): Promise<string> {
  await check(input);
  const last = await prisma.specialityRow.aggregate({ _max: { position: true } });
  const row = await prisma.specialityRow.create({
    data: {
      title: input.title,
      blurb: input.blurb,
      departmentId: input.departmentId,
      position: (last._max.position ?? -1) + 1,
      items: { create: itemsFor(input.productIds) },
    },
  });
  return row.id;
}

export async function deleteSpecialityRow(id: string): Promise<void> {
  await prisma.specialityRow.delete({ where: { id } });
}

/**
 * Saves the order of the rows, given every row's id top to bottom. Refused if
 * the ids are not exactly today's rows (someone added or removed one since
 * the page loaded), so an old page cannot shuffle rows it never saw.
 */
export async function setSpecialityOrder(ids: string[]): Promise<void> {
  const rows = await prisma.specialityRow.findMany({ select: { id: true } });
  const known = new Set(rows.map((r) => r.id));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) {
    throw new SpecialityError("The rows changed since this page loaded. Reload the page and try again.");
  }
  await prisma.$transaction(
    ids.map((id, position) => prisma.specialityRow.update({ where: { id }, data: { position } })),
  );
}
