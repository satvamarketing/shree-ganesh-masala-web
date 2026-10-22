"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { readSpecialityForm } from "@/lib/speciality-input";
import {
  createSpecialityRow,
  deleteSpecialityRow,
  findRowProducts,
  type RowProduct,
  SpecialityError,
  setSpecialityOrder,
  updateSpecialityRow,
} from "@/lib/speciality-store";
import { requireStaff } from "@/lib/staff";

function changed() {
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/specialities");
}

export type SaveRowResult = { saved: true; id: string } | { errors: Record<string, string> };

/** Saves a row (id set) or adds one (id null); the caller moves on to the new row. */
export async function saveSpecialityRowAction(id: string | null, form: FormData): Promise<SaveRowResult> {
  await requireStaff();
  const result = readSpecialityForm(form);
  if (!result.ok) return { errors: result.errors };
  try {
    if (id) await updateSpecialityRow(id, result.data);
    else id = await createSpecialityRow(result.data);
  } catch (error) {
    if (error instanceof SpecialityError) return { errors: { form: error.message } };
    throw error;
  }
  changed();
  return { saved: true, id };
}

export async function deleteSpecialityRowAction(id: string): Promise<void> {
  await requireStaff();
  await deleteSpecialityRow(id);
  changed();
}

/**
 * Saves the rows' order: every id, top to bottom, exactly as the list shows
 * it. Next.js sends a browser's actions one at a time, so after quick presses
 * the last order shown is the one saved.
 */
export async function saveSpecialityOrderAction(ids: string[]): Promise<{ error?: string }> {
  await requireStaff();
  try {
    await setSpecialityOrder(ids);
  } catch (error) {
    if (error instanceof SpecialityError) return { error: error.message };
    throw error;
  }
  changed();
  return {};
}

export async function findRowProductsAction(query: string): Promise<RowProduct[]> {
  await requireStaff();
  return findRowProducts(query);
}
