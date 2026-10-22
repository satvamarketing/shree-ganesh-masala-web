// Checks the database holds exactly the catalogue the code-based site showed.
//
//   npx tsx --env-file=.env.local scripts/check-db-parity.ts
//
// Run after `npm run db:seed` (and again after seeding production at launch).
// Compares every product, field by field, with the code-based source (the
// Shopify import with the client's overrides applied), and reports whether the
// database's alphabetical order matches JavaScript's. Exits non-zero on any
// field difference or missing product.
import { products as source } from "@/data/catalog";
import { prisma } from "@/lib/db";

async function main() {
  const rows = await prisma.product.findMany({
    include: {
      brand: true,
      departments: { select: { slug: true }, orderBy: { slug: "asc" } },
    },
    orderBy: [{ title: "asc" }, { handle: "asc" }],
  });
  const now = new Map(
    rows.map((r) => [
      r.handle,
      {
        handle: r.handle,
        title: r.title,
        rawTitle: r.rawTitle,
        brand: r.brand.name,
        isHouseBrand: r.brand.isHouseBrand,
        departments: r.departments.map((d) => d.slug),
        size: r.size,
        unitsPerCarton: r.unitsPerCarton,
        image: r.imageUrl,
        description: r.description,
      },
    ]),
  );

  const problems: string[] = [];
  for (const p of source) {
    const n = now.get(p.handle);
    if (!n) {
      problems.push(`missing: ${p.handle}`);
      continue;
    }
    const expected = { ...p, departments: [...p.departments].sort() };
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
      // A brand spelled two ways in Shopify is one brand now (see catalog-seed).
      const want =
        key === "brand"
          ? n.brand.toLowerCase() === p.brand.toLowerCase()
          : null;
      const same =
        want ?? JSON.stringify(expected[key]) === JSON.stringify(n[key]);
      if (!same)
        problems.push(
          `${p.handle}.${key}: ${JSON.stringify(expected[key])} → ${JSON.stringify(n[key])}`,
        );
    }
  }
  if (now.size !== source.length)
    problems.push(`count: source ${source.length}, database ${now.size}`);

  const dbOrder = rows.map((r) => r.handle);
  const jsOrder = [...rows]
    .sort(
      (a, b) =>
        a.title.localeCompare(b.title) || a.handle.localeCompare(b.handle),
    )
    .map((r) => r.handle);
  const firstOrderDiff = dbOrder.findIndex((h, i) => h !== jsOrder[i]);

  console.log(
    `${source.length} source products, ${now.size} in the database, ${problems.length} problem(s).`,
  );
  for (const p of problems.slice(0, 30)) console.log(`  ${p}`);
  console.log(
    firstOrderDiff === -1
      ? "Database order matches JavaScript alphabetical order."
      : `Order differs from position ${firstOrderDiff}: db ${dbOrder.slice(firstOrderDiff, firstOrderDiff + 3).join(", ")} | js ${jsOrder.slice(firstOrderDiff, firstOrderDiff + 3).join(", ")}`,
  );
  await prisma.$disconnect();
  if (problems.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
