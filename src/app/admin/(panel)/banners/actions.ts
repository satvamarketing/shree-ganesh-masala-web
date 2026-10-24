"use server";

import { updateTag } from "next/cache";
import { type BannerInput, readBanners } from "@/lib/banner-input";
import { saveBanners } from "@/lib/banner-store";
import { allowedHrefs } from "@/lib/link-options";
import { SITE_TAG } from "@/lib/site-data";
import { requireStaff } from "@/lib/staff";
import { cloudinaryCloudName, UPLOADS_NOT_SET_UP, type UploadTarget, uploadTarget } from "@/lib/uploads";

export async function bannerUploadTargetAction(): Promise<UploadTarget | { error: string }> {
  await requireStaff();
  return uploadTarget("banners") ?? { error: UPLOADS_NOT_SET_UP };
}

/** Saves the whole slider as shown in the editor; errors are keyed "<row>.<field>". */
export async function saveBannersAction(banners: BannerInput[]): Promise<{ errors?: Record<string, string> }> {
  await requireStaff();
  const read = readBanners(banners, await allowedHrefs(), cloudinaryCloudName());
  if (!read.ok) return { errors: read.errors };
  await saveBanners(read.banners);
  updateTag(SITE_TAG);
  return {};
}
