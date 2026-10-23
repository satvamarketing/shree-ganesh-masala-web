"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createBrand, deleteBrand, readBrandForm, readBrandName, setBrandLogo, updateBrand } from "@/lib/brand-store";
import { CATALOG_TAG } from "@/lib/catalog-data";
import { TaxonomyError } from "@/lib/department-store";
import { isAllowedImageUrl } from "@/lib/image-url";
import { requireStaff } from "@/lib/staff";
import { cloudinaryCloudName, UPLOADS_NOT_SET_UP, type UploadTarget, uploadTarget } from "@/lib/uploads";

async function attempt(work: () => Promise<void>): Promise<{ error?: string }> {
  try {
    await work();
  } catch (error) {
    if (error instanceof TaxonomyError) return { error: error.message };
    throw error;
  }
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/brands");
  revalidatePath("/admin/products");
  return {};
}

export async function addBrandAction(name: string): Promise<{ id?: string; error?: string }> {
  await requireStaff();
  const read = readBrandName(name);
  if (!read.ok) return { error: read.error };
  let id = "";
  const result = await attempt(async () => {
    id = await createBrand(read.name);
  });
  return result.error ? result : { id };
}

export async function saveBrandAction(
  id: string,
  input: { name: string; blurb: string; isHouseBrand: boolean },
): Promise<{ errors?: Record<string, string> }> {
  await requireStaff();
  const read = readBrandForm(input);
  if (!read.ok) return { errors: read.errors };
  const result = await attempt(() => updateBrand(id, read.data));
  return result.error ? { errors: { form: result.error } } : {};
}

export async function deleteBrandAction(id: string): Promise<{ error?: string }> {
  await requireStaff();
  return attempt(() => deleteBrand(id));
}

export async function brandLogoTargetAction(): Promise<UploadTarget | { error: string }> {
  await requireStaff();
  return uploadTarget("brands") ?? { error: UPLOADS_NOT_SET_UP };
}

export async function setBrandLogoAction(id: string, url: string | null): Promise<{ error?: string }> {
  await requireStaff();
  if (url !== null && !isAllowedImageUrl(url, cloudinaryCloudName())) {
    return { error: "That logo address is not one this site uses." };
  }
  return attempt(() => setBrandLogo(id, url));
}
