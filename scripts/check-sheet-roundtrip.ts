// Exports every product to .xlsx, reads the file back and plans an import.
// An untouched export must plan no changes and no errors; anything else means
// the sheet would silently edit products nobody touched.
//
//   npx tsx --env-file=.env.local scripts/check-sheet-roundtrip.ts
import { prisma } from "@/lib/db";
import { planProductImport } from "@/lib/product-import";
import { buildExportWorkbook, loadSheetProducts, readImportWorkbook } from "@/lib/product-sheet";

async function main() {
  const { products, known } = await loadSheetProducts();
  const file = await buildExportWorkbook(products);
  const { headers, rows } = await readImportWorkbook(new Uint8Array(file).buffer);
  const plan = planProductImport(headers, rows, products, known);
  console.log(`${products.length} products exported, ${rows.length} rows read back, ${(file.length / 1024).toFixed(0)} KB.`);
  console.log(`Planned: ${plan.changes.length} changes, ${plan.errors.length} errors.`);
  for (const c of plan.changes.slice(0, 8)) console.log("  change", c.handle, JSON.stringify(c.diffs));
  for (const e of plan.errors.slice(0, 8)) console.log("  error row", e.row, e.message);
  if (plan.changes.length || plan.errors.length || rows.length !== products.length) process.exitCode = 1;
}

main().finally(() => prisma.$disconnect());
