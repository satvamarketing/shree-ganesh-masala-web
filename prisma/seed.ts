// Moves the code-based catalogue into the database, once (spec: Migration).
//
//   npm run db:seed
//
// The source is exactly what the site shows today: the Shopify import with the
// client's overrides applied, the house brands, the departments with their
// final cover photos, and the speciality rows with the products shown in each.
// buildCatalogSeed (src/lib/catalog-seed.ts, tested) turns that into rows and
// refuses anything that would lose data; this script only writes them.
import { brands as houseBrands } from "@/data/brands";
import { departments, products } from "@/data/catalog";
import { departmentImageOverrides } from "@/data/department-overrides";
import { showcase, SHOWCASE_ROW_LIMIT } from "@/data/story";
import { buildCatalogSeed } from "@/lib/catalog-seed";
import { prisma } from "@/lib/db";
import { pickShowcase } from "@/lib/showcase";

async function main() {
  const existing = await prisma.product.count();
  if (existing > 0) {
    throw new Error(`The database already has ${existing} products; the seed only runs once, on an empty database.`);
  }

  const seed = buildCatalogSeed({
    products,
    houseBrands,
    departments: departments.map((d) => ({
      name: d.name,
      slug: d.slug,
      image: departmentImageOverrides[d.slug]?.image ?? d.image,
    })),
    specialities: showcase.map((row) => ({
      title: row.title,
      blurb: row.blurb,
      department: row.department,
      handles: pickShowcase(products, row.department, row.prefer, {
        limit: SHOWCASE_ROW_LIMIT,
        brand: "brand" in row ? row.brand : undefined,
      }).map((p) => p.handle),
    })),
  });

  await prisma.$transaction(
    async (tx) => {
      await tx.brand.createMany({ data: seed.brands });
      await tx.department.createMany({ data: seed.departments });

      const brandId = new Map((await tx.brand.findMany()).map((b) => [b.slug, b.id]));
      for (const p of seed.products) {
        await tx.product.create({
          data: {
            handle: p.handle,
            title: p.title,
            rawTitle: p.rawTitle,
            brandId: brandId.get(p.brandSlug)!,
            departments: { connect: p.departmentSlugs.map((slug) => ({ slug })) },
            size: p.size,
            unitsPerCarton: p.unitsPerCarton,
            description: p.description,
            imageUrl: p.imageUrl,
          },
        });
      }

      const productId = new Map(
        (await tx.product.findMany({ select: { id: true, handle: true } })).map((p) => [p.handle, p.id]),
      );
      for (const row of seed.specialities) {
        await tx.specialityRow.create({
          data: {
            title: row.title,
            blurb: row.blurb,
            position: row.position,
            department: { connect: { slug: row.departmentSlug } },
            items: {
              create: row.productHandles.map((handle, position) => ({
                productId: productId.get(handle)!,
                position,
              })),
            },
          },
        });
      }
    },
    { timeout: 300_000 },
  );

  // Read back what was written and compare with what was meant to be.
  const [productCount, brandCount, departmentCount, rowCount, itemCount, withPhoto] = await Promise.all([
    prisma.product.count(),
    prisma.brand.count(),
    prisma.department.count(),
    prisma.specialityRow.count(),
    prisma.specialityItem.count(),
    prisma.product.count({ where: { imageUrl: { not: null } } }),
  ]);
  const expected = {
    products: seed.products.length,
    brands: seed.brands.length,
    departments: seed.departments.length,
    rows: seed.specialities.length,
    items: seed.specialities.reduce((n, r) => n + r.productHandles.length, 0),
    withPhoto: seed.products.filter((p) => p.imageUrl).length,
  };
  const actual = { products: productCount, brands: brandCount, departments: departmentCount, rows: rowCount, items: itemCount, withPhoto };
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(`Seed mismatch: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
  console.log("Seeded:", actual);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
