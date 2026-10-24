import { isAllowedImageUrl } from "@/lib/image-url";

/**
 * Reads and checks the whole banner slider as staff left it (spec: banners).
 * Pure; the caller supplies the links that exist today and the Cloudinary
 * account uploads may come from.
 */

export const BANNER_MAX = 8;
export const BANNER_ALT_MAX = 200;
/** The slider's shape: banners carry their own lettering, so none is cropped on the site. */
export const BANNER_WIDTH = 1400;
export const BANNER_HEIGHT = 479;

export type BannerInput = { imageUrl: string; alt: string; href: string };

export function readBanners(
  raw: unknown,
  allowedHrefs: Set<string>,
  cloudName: string | null,
): { ok: true; banners: BannerInput[] } | { ok: false; errors: Record<string, string> } {
  const list = Array.isArray(raw) ? raw : [];
  if (list.length > BANNER_MAX) {
    return { ok: false, errors: { form: `The slider holds up to ${BANNER_MAX} banners; there are ${list.length}.` } };
  }
  const errors: Record<string, string> = {};
  const banners = list.map((item, i) => {
    const b = (item ?? {}) as Record<string, unknown>;
    const imageUrl = String(b.imageUrl ?? "");
    const alt = String(b.alt ?? "").trim().replace(/\s+/g, " ");
    const href = String(b.href ?? "");
    if (!imageUrl) errors[`${i}.imageUrl`] = "Add a picture, or remove this banner.";
    else if (!isAllowedImageUrl(imageUrl, cloudName)) errors[`${i}.imageUrl`] = "Upload the picture again.";
    if (!alt) errors[`${i}.alt`] = "Describe the picture for people who cannot see it.";
    else if (alt.length > BANNER_ALT_MAX) errors[`${i}.alt`] = `Keep it under ${BANNER_ALT_MAX} characters (this is ${alt.length}).`;
    if (href !== "" && !allowedHrefs.has(href)) errors[`${i}.href`] = "That page no longer exists. Choose another.";
    return { imageUrl, alt, href };
  });
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, banners };
}
