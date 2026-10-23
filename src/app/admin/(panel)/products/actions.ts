"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { isAllowedImageUrl } from "@/lib/image-url";
import { readProductForm } from "@/lib/product-input";
import { createProduct, deleteProduct, setProductImage, updateProduct } from "@/lib/product-store";
import { requireStaff } from "@/lib/staff";
import { cloudinaryCloudName, UPLOADS_NOT_SET_UP, type UploadTarget, uploadTarget } from "@/lib/uploads";


export type SaveProductResult = { errors: Record<string, string> } | { saved: true } | { created: string };

/**
 * Saves the edit form (handle set) or adds a new product (handle null; the
 * form then opens the new product). Called directly from the form's submit
 * handler, not as a form action: see ProductForm.
 */
export async function saveProductAction(handle: string | null, form: FormData): Promise<SaveProductResult> {
  await requireStaff();
  const result = readProductForm(form);
  if (!result.ok) return { errors: result.errors };

  const created = handle ? null : await createProduct(result.data);
  if (handle) await updateProduct(handle, result.data);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  return created ? { created } : { saved: true };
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

/**
 * Where the browser should send a product photo (Cloudinary or local). An
 * explanation rather than a throw when uploads are not set up: production
 * hides thrown messages, and staff need to know why.
 */
export async function productPhotoTargetAction(): Promise<UploadTarget | { error: string }> {
  await requireStaff();
  return (
    uploadTarget("products") ?? { error: UPLOADS_NOT_SET_UP }
  );
}

/** Stores (or, with null, removes) a product's photo once it is uploaded. */
export async function setProductPhotoAction(handle: string, url: string | null): Promise<{ error?: string }> {
  await requireStaff();
  if (url !== null && !isAllowedImageUrl(url, cloudinaryCloudName())) {
    return { error: "That photo address is not one this site uses." };
  }
  await setProductImage(handle, url);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  return {};
}
