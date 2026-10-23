"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog-data";
import {
  createDepartment,
  deleteDepartment,
  readDepartmentName,
  renameDepartment,
  setDepartmentImage,
  TaxonomyError,
} from "@/lib/department-store";
import { isAllowedImageUrl } from "@/lib/image-url";
import { requireStaff } from "@/lib/staff";
import { cloudinaryCloudName, UPLOADS_NOT_SET_UP, type UploadTarget, uploadTarget } from "@/lib/uploads";

function changed() {
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/departments");
  revalidatePath("/admin/products");
}

async function attempt(work: () => Promise<void>): Promise<{ error?: string }> {
  try {
    await work();
  } catch (error) {
    if (error instanceof TaxonomyError) return { error: error.message };
    throw error;
  }
  changed();
  return {};
}

export async function addDepartmentAction(name: string): Promise<{ id?: string; error?: string }> {
  await requireStaff();
  const read = readDepartmentName(name);
  if (!read.ok) return { error: read.error };
  let id = "";
  const result = await attempt(async () => {
    id = await createDepartment(read.name);
  });
  return result.error ? result : { id };
}

export async function renameDepartmentAction(id: string, name: string): Promise<{ error?: string }> {
  await requireStaff();
  const read = readDepartmentName(name);
  if (!read.ok) return { error: read.error };
  return attempt(() => renameDepartment(id, read.name));
}

export async function deleteDepartmentAction(id: string): Promise<{ error?: string }> {
  await requireStaff();
  return attempt(() => deleteDepartment(id));
}

export async function departmentPhotoTargetAction(): Promise<UploadTarget | { error: string }> {
  await requireStaff();
  return uploadTarget("departments") ?? { error: UPLOADS_NOT_SET_UP };
}

export async function setDepartmentPhotoAction(id: string, url: string | null): Promise<{ error?: string }> {
  await requireStaff();
  if (url !== null && !isAllowedImageUrl(url, cloudinaryCloudName())) {
    return { error: "That photo address is not one this site uses." };
  }
  return attempt(() => setDepartmentImage(id, url));
}
