import "server-only";
import { signCloudinaryParams } from "@/lib/cloudinary-sign";
import path from "node:path";

/**
 * Where admin photo uploads go (spec: Photos).
 *
 * Cloudinary when its three keys are set: the browser uploads straight to
 * Cloudinary with a signature from us, so large phone photos never pass
 * through this site. Otherwise, in development only, a local folder
 * (.uploads, gitignored) served by /api/uploads. Development needs no
 * account; production needs the keys.
 */
export type UploadFolder = "products" | "departments" | "brands" | "banners";

/** What staff see when no upload destination is set up (production without Cloudinary keys). */
export const UPLOADS_NOT_SET_UP =
  "Photo uploads are not set up yet. The Cloudinary account needs connecting; ask your developer.";

export type UploadTarget =
  | { mode: "cloudinary"; uploadUrl: string; apiKey: string; folder: string; timestamp: number; signature: string }
  | { mode: "local"; uploadUrl: string; folder: UploadFolder };

export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".uploads");

export function cloudinaryCloudName(): string | null {
  return process.env.CLOUDINARY_CLOUD_NAME || null;
}

function cloudinaryKeys() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

export function localUploadsAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}

/** Null when uploads are not set up (production without Cloudinary keys). */
export function uploadTarget(folder: UploadFolder): UploadTarget | null {
  const keys = cloudinaryKeys();
  if (keys) {
    const timestamp = Math.floor(Date.now() / 1000);
    const cloudFolder = `shree-ganesh/${folder}`;
    const signature = signCloudinaryParams({ folder: cloudFolder, timestamp }, keys.apiSecret);
    return {
      mode: "cloudinary",
      uploadUrl: `https://api.cloudinary.com/v1_1/${keys.cloudName}/image/upload`,
      apiKey: keys.apiKey,
      folder: cloudFolder,
      timestamp,
      signature,
    };
  }
  if (!localUploadsAllowed()) return null;
  return { mode: "local", uploadUrl: "/api/admin/uploads", folder };
}
