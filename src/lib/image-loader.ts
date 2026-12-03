/**
 * next/image loader (next.config.ts → images.loaderFile).
 *
 * The site does not use the host's image optimiser. On Vercel's Hobby plan it
 * allows 5,000 transformations a month, and past that new images fail with a
 * 402 and show their alt text; the ~1,000 catalogue photos at several widths
 * each would run through that. Nothing needs it anyway:
 * - Local images in /public are already sized and encoded as WebP by the
 *   import scripts (catalogue photos are 600px, ~31 KB), so they are served
 *   as they are.
 * - Admin uploads live on Cloudinary, which resizes and picks the format
 *   itself through its URL (f_auto, q_auto, w_…), with no monthly cap that
 *   matters at this size.
 */
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const cloudinary = CLOUDINARY_UPLOAD.exec(src);
  if (cloudinary) return `${cloudinary[1]}f_auto,q_auto,c_limit,w_${width}/${cloudinary[2]}`;
  // Same file at every width. In development the width is added so Next.js
  // does not warn that the loader "does not implement width"; production
  // keeps one URL per image so the browser and the CDN cache it once.
  return process.env.NODE_ENV === "development" ? `${src}?w=${width}` : src;
}
