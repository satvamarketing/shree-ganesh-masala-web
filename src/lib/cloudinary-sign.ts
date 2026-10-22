import { createHash } from "node:crypto";

/**
 * Cloudinary's upload signature: the signed parameters sorted by name, joined
 * as a query string, with the API secret appended, SHA-1 hashed. Tested
 * against the example in Cloudinary's documentation.
 */
export function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const query = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(query + apiSecret).digest("hex");
}
