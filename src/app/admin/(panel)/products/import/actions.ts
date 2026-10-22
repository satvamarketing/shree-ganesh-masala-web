"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { type ImportError, type ImportPlan, planFingerprint, planProductImport, type ProductChange } from "@/lib/product-import";
import { applyImport, loadSheetProducts, readImportWorkbook } from "@/lib/product-sheet";
import { requireStaff } from "@/lib/staff";

export type ImportPreview = {
  changeCount: number;
  /** The first changes, for the preview; the rest are counted, not listed. */
  changes: Pick<ProductChange, "handle" | "row" | "diffs">[];
  errors: ImportError[];
  /** Ties "Save" to exactly this preview (see applyImportAction). */
  fingerprint: string;
};

const PREVIEW_LIMIT = 200;

async function plan(form: FormData): Promise<{ error: string } | { plan: ImportPlan }> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose the Excel file to upload." };
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return { error: "That is not an .xlsx file. Upload the file you downloaded from here." };
  }
  let sheet;
  try {
    sheet = await readImportWorkbook(await file.arrayBuffer());
  } catch {
    return { error: "That file could not be read. Save it as an Excel workbook (.xlsx) and try again." };
  }
  const { products, known } = await loadSheetProducts();
  return { plan: planProductImport(sheet.headers, sheet.rows, products, known) };
}

/** Step 1: what this file would change. Nothing is saved. */
export async function previewImportAction(form: FormData): Promise<ImportPreview | { error: string }> {
  await requireStaff();
  const result = await plan(form);
  if ("error" in result) return { error: result.error };
  const { changes, errors } = result.plan;
  return {
    changeCount: changes.length,
    changes: changes.slice(0, PREVIEW_LIMIT).map(({ handle, row, diffs }) => ({ handle, row, diffs })),
    errors,
    fingerprint: planFingerprint(changes),
  };
}

/**
 * Step 2: save. The same file is planned again against the products as they
 * are now, and saved only if the result is exactly what staff previewed; if
 * someone changed a product in between, they are asked to check again.
 */
export async function applyImportAction(form: FormData): Promise<{ saved: number } | { error: string }> {
  await requireStaff();
  const result = await plan(form);
  if ("error" in result) return { error: result.error };
  const { changes, errors } = result.plan;
  if (errors.length > 0) return { error: "The file has problems. Check it again." };
  if (planFingerprint(changes) !== String(form.get("fingerprint"))) {
    return { error: "Products changed since you checked this file. Check it again before saving." };
  }
  await applyImport(changes);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  return { saved: changes.length };
}
