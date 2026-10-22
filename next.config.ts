import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are prerendered and served from cache; database reads are cached
  // with tags, and an admin save refreshes just those tags (see
  // src/lib/catalog-data.ts). Spec: Freshness.
  cacheComponents: true,
  experimental: {
    // The Excel import uploads a whole product sheet through a Server
    // Action; today's is ~150 KB, so 4 MB leaves room as prices and
    // descriptions grow. The default is 1 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  images: {
    // Admin photo uploads (lib/uploads.ts). The only remote host allowed;
    // check:constraints fails if any other appears.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
    // All catalog, brand and department imagery ships locally in /public,
    // written there by scripts/import-shopify.mjs. No remote patterns: the
    // site must keep working after the Shopify store is retired.
    formats: ["image/webp"],
  },
  async redirects() {
    // Old routes 308 rather than 404 for anything already linking to them.
    // Trade accounts were dropped in client round 2, so /wholesale now lands
    // on the contact page.
    return [
      { source: "/story", destination: "/about", permanent: true },
      { source: "/wholesale", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
