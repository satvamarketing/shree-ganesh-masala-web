// Asserts every image referenced in data is either a file on disk or an
// upload on Cloudinary, and that product videos and their links resolve.
// Run: npm run check:assets
//
// Since launch (December 2026) product, department, brand and banner images
// live on Cloudinary and are managed in the admin; only the logo, badge,
// about-page photo and video files still ship in public/.
import { access } from "node:fs/promises";
import path from "node:path";

const problems = [];
const CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/[a-z0-9-]+\/image\/upload\/\S+$/;

async function check(src, where) {
  // An empty src is an intentionally unfilled slot; the UI renders a designed
  // panel for those. Only a non-empty path that does not resolve is a problem.
  if (!src) return;
  if (CLOUDINARY.test(src)) return;
  if (!src.startsWith("/")) {
    problems.push(`${where}: "${src}" is neither root-relative nor a Cloudinary upload`);
    return;
  }
  try {
    await access(path.join("public", src));
  } catch {
    problems.push(`${where}: missing public${src}`);
  }
}

// Read the JSON directly rather than through src/data/catalog.ts: that module
// uses a bare JSON import, which the bundler resolves but plain Node ESM does
// not without an import attribute.
const { default: products } = await import("../src/data/catalog.json", {
  with: { type: "json" },
});
const { departments } = await import("../src/data/departments.ts");
const { brands } = await import("../src/data/brands.ts");
const { images } = await import("../src/data/images.ts");
const { clientOverrides } = await import("../src/data/catalog-overrides.ts");

for (const d of departments) await check(d.image, `department "${d.slug}"`);
for (const b of brands) await check(b.logo, `brand "${b.slug}"`);
for (const [key, slot] of Object.entries(images))
  await check(slot.src, `image "${key}"`);
for (const p of products) await check(p.image, `product "${p.handle}"`);
// The client's photos, applied over the import (src/data/catalog-overrides.ts).
for (const [handle, src] of Object.entries(clientOverrides.images))
  await check(src, `client photo for "${handle}"`);
for (const a of clientOverrides.added) await check(a.image, `added product "${a.title}"`);
// Product videos (src/data/videos.ts): both files exist, and every product a
// video is shown on is a real product.
const { videos } = await import("../src/data/videos.ts");
const { applyCatalogOverrides } = await import("../src/lib/catalog-overrides.ts");
const shown = applyCatalogOverrides(products, { ...clientOverrides, houseBrands: brands.map((b) => b.name) });
const handles = new Set(shown.map((p) => p.handle));
for (const v of videos) {
  await check(`/videos/${v.slug}.mp4`, `video "${v.slug}"`);
  await check(`/videos/${v.slug}.webp`, `video poster "${v.slug}"`);
  for (const h of v.handles) if (!handles.has(h)) problems.push(`video "${v.slug}": no product "${h}"`);
}

if (problems.length > 0) {
  console.error(`✗ ${problems.length} missing asset(s):`);
  for (const p of problems.slice(0, 40)) console.error(`   ${p}`);
  if (problems.length > 40)
    console.error(`   …and ${problems.length - 40} more`);
  process.exit(1);
}

const needsReal = Object.entries(images)
  .filter(([, s]) => s.needsReal)
  .map(([k]) => k);
const noLogo = brands.filter((b) => !b.logo).map((b) => b.slug);

console.log(
  `✓ all assets resolve — ${products.length} imported + ${clientOverrides.added.length} added products, ` +
    `${departments.length} departments, ${brands.length} brands, ${videos.length} videos.`,
);
console.log(`  ${needsReal.length} image slot(s) awaiting a real asset: ${needsReal.join(", ")}`);
if (noLogo.length > 0)
  console.log(`  ${noLogo.length} brand(s) with no logo file: ${noLogo.join(", ")}`);
