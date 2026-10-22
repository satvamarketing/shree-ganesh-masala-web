/** The site's own image folders (served from /public) and local uploads. */
const LOCAL = /^\/(catalog|catalog-client|departments|brands|banners|photos|api\/uploads)\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Whether an image address may be stored against a product, brand or
 * department: one of the site's own image folders, a local development
 * upload, or an upload to this site's Cloudinary account over HTTPS. Anything
 * else is refused, so a crafted request cannot point the site at someone
 * else's image.
 */
export function isAllowedImageUrl(url: string, cloudinaryCloudName: string | null): boolean {
  if (LOCAL.test(url)) return true;
  if (!cloudinaryCloudName) return false;
  const prefix = `https://res.cloudinary.com/${cloudinaryCloudName}/image/upload/`;
  return url.startsWith(prefix) && !url.includes("..") && url.length < 500;
}
