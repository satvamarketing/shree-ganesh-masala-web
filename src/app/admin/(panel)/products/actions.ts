"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { readProductForm } from "@/lib/product-input";
import { createProduct, deleteProduct, updateProduct } from "@/lib/product-store";
import { requireStaff } from "@/lib/staff";

import type { ProductFormValues } from "./product-form";

/**
 * `values` echoes what was submitted: React 19 resets a form after its action
 * runs, so without it a validation error would wipe everything typed.
 */
export type ProductFormState = {
  errors?: Record<string, string>;
  saved?: boolean;
  values: ProductFormValues;
} | null;

function submitted(form: FormData): ProductFormValues {
  const text = (name: string) => String(form.get(name) ?? "");
  return {
    title: text("title"),
    brandId: text("brandId"),
    departmentIds: form.getAll("departmentIds").map(String),
    size: text("size"),
    unitsPerCarton: text("unitsPerCarton"),
    description: text("description"),
    unitPrice: text("unitPrice"),
    cartonPrice: text("cartonPrice"),
    hidden: form.get("hidden") === "on",
  };
}

/** Saves the edit form (handle set) or adds a new product (handle null). */
export async function saveProductAction(
  handle: string | null,
  _prev: ProductFormState,
  form: FormData,
): Promise<ProductFormState> {
  await requireStaff();
  const values = submitted(form);
  const result = readProductForm(form);
  if (!result.ok) return { errors: result.errors, values };

  if (handle) {
    await updateProduct(handle, result.data);
    updateTag(CATALOG_TAG);
    revalidatePath("/admin/products");
    return { saved: true, values };
  }
  const created = await createProduct(result.data);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  redirect(`/admin/products/${created}?created=1`);
}

/**
 * Deletes and returns; the button then loads the product list itself. Not a
 * redirect() here: with cache components the add page stays mounted in the
 * background, and a redirect queued behind its pending form transition never
 * completed (reproduced: refuse an empty add, add, then delete).
 */
export async function deleteProductAction(handle: string): Promise<void> {
  await requireStaff();
  await deleteProduct(handle);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
}
