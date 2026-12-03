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
    // Images bypass the host's optimiser (Hobby caps it at 5,000 a month):
    // local files ship pre-sized, Cloudinary resizes uploads. See the loader.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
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

      // The old Shopify store on shreeganesh.com.au (until December 2026), so
      // search results and saved links land on the same thing here. Product
      // handles were imported from Shopify unchanged; an unknown department
      // shows the whole range; query strings (?q= on /search) carry over.
      { source: "/products/:handle", destination: "/range/:handle", permanent: true },
      { source: "/collections/:collection/products/:handle", destination: "/range/:handle", permanent: true },
      { source: "/collections/all", destination: "/range", permanent: true },
      { source: "/collections", destination: "/departments", permanent: true },
      { source: "/collections/:slug", destination: "/range?department=:slug", permanent: true },
      { source: "/search", destination: "/range", permanent: true },
      { source: "/cart", destination: "/order-list", permanent: true },
      { source: "/pages/:page(contact|contact-us)", destination: "/contact", permanent: true },
      { source: "/pages/:page(about|about-us|our-story)", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
