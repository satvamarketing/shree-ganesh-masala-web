import "server-only";
import { slugify } from "@/lib/catalog-seed";
import { prisma } from "@/lib/db";

/** A department or brand edit the shop can fix itself (shown to staff as is). */
export class TaxonomyError extends Error {}

export async function listDepartments() {
  const rows = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true, specialities: true } },
      products: { where: { hidden: false }, select: { id: true } },
    },
  });
  return rows.map((d) => ({
    id: d.id,
    name: d.name,
    slug: d.slug,
    imageUrl: d.imageUrl,
    products: d._count.products,
    visibleProducts: d.products.length,
    specialities: d._count.specialities,
  }));
}

export async function getDepartment(id: string) {
  const d = await prisma.department.findUnique({
    where: { id },
    include: { _count: { select: { products: true, specialities: true } } },
  });
  return d && { id: d.id, name: d.name, slug: d.slug, imageUrl: d.imageUrl, products: d._count.products, specialities: d._count.specialities };
}

export function readDepartmentName(value: unknown): { ok: true; name: string } | { ok: false; error: string } {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, error: "Give the department a name." };
  if (name.length > 50) return { ok: false, error: "Keep the name under 50 characters." };
  return { ok: true, name };
}

async function assertNameFree(name: string, exceptId?: string) {
  const clash = await prisma.department.findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    select: { name: true },
  });
  if (clash) throw new TaxonomyError(`There is already a department called “${clash.name}”.`);
}

/** Adds a department; its address comes from the name and never changes after. */
export async function createDepartment(name: string): Promise<string> {
  await assertNameFree(name);
  const base = slugify(name) || "department";
  let slug = base;
  for (let n = 2; await prisma.department.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;
  const last = await prisma.department.aggregate({ _max: { position: true } });
  const created = await prisma.department.create({
    data: { name, slug, position: (last._max.position ?? -1) + 1 },
  });
  return created.id;
}

/** Renames a department. The address (slug) stays, so links keep working. */
export async function renameDepartment(id: string, name: string): Promise<void> {
  await assertNameFree(name, id);
  await prisma.department.update({ where: { id }, data: { name } });
}

export async function setDepartmentImage(id: string, url: string | null): Promise<void> {
  await prisma.department.update({ where: { id }, data: { imageUrl: url } });
}

/** Deletes a department with no products; speciality rows linking to it lose their "View all" link. */
export async function deleteDepartment(id: string): Promise<void> {
  const products = await prisma.product.count({ where: { departments: { some: { id } } } });
  if (products > 0) {
    throw new TaxonomyError(`It still has ${products} ${products === 1 ? "product" : "products"}. Move them to another department first.`);
  }
  await prisma.$transaction([
    prisma.specialityRow.updateMany({ where: { departmentId: id }, data: { departmentId: null } }),
    prisma.department.delete({ where: { id } }),
  ]);
}
