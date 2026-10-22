// Turns a folder of product photos from the client into site images and the
// catalogue overrides that use them.
//
//   node scripts/build-client-photos.mjs "<client folder>" [mapping.json]
//
// The mapping (default assets-src/client-photos-2026-10.json) says what each
// file is: a photo for existing products, a new product, or not used. This
// script writes:
//   public/catalog-client/*.webp       one image per photo used, 1000px max
//   src/data/catalog-overrides.ts      generated; applied over the Shopify import
//
// The client's folder itself is not committed (148 MB of print-resolution
// files); the mapping is, so a later batch is an edit to the JSON and a re-run.
//
// A photo is skipped when it is the picture the site already shows and not
// meaningfully sharper: many files in the first batch were exactly that.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [folder, mappingPath = "assets-src/client-photos-2026-10.json"] = process.argv.slice(2);
if (!folder) {
  console.error('Usage: node scripts/build-client-photos.mjs "<client folder>" [mapping.json]');
  process.exit(1);
}

const OUT_DIR = "public/catalog-client";
const MAX = 1000;
/** Below this the two images are the same picture (mean grey diff, 0-255). */
const SAME_PICTURE = 8;
/** A same-picture file must be this much larger to be worth swapping in. */
const SHARPER = 1.5;

const mapping = JSON.parse(await readFile(mappingPath, "utf8"));
const catalog = JSON.parse(await readFile("src/data/catalog.json", "utf8"));
const norm = (s) => s.replace(/\s+/g, " ").trim();

/** Same rule as handleFor in src/lib/catalog-overrides.ts. */
const slug = (title, size) =>
  `${title} ${size ?? ""}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Front faces, as fractions of the image, for print artwork. */
const CROPS = {
  // Unfolded toast box: the front panel sits right of centre.
  net: { left: 0.5, top: 0.33, width: 0.27, height: 0.345 },
  // Flat Toast Rusk design: the right-hand front panel.
  flat: { left: 0.5, top: 0.22, width: 0.375, height: 0.566 },
};

const signature = (input) =>
  sharp(input)
    .rotate()
    .resize(24, 24, { fit: "contain", background: "#fff" })
    .flatten({ background: "#fff" })
    .grayscale()
    .raw()
    .toBuffer();

async function samePictureNoSharper(file, existing) {
  const [a, b] = await Promise.all([signature(file), signature(path.join("public", existing))]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]);
  diff /= a.length;
  const [nm, em] = await Promise.all([sharp(file).metadata(), sharp(path.join("public", existing)).metadata()]);
  const longest = (m) => Math.max(m.width, m.height);
  return diff <= SAME_PICTURE && longest(nm) < longest(em) * SHARPER;
}

async function render(file, crop, outName) {
  let img = sharp(file).rotate();
  if (crop) {
    const m = await sharp(file).metadata();
    const c = CROPS[crop];
    img = img.extract({
      left: Math.round(m.width * c.left),
      top: Math.round(m.height * c.top),
      width: Math.round(m.width * c.width),
      height: Math.round(m.height * c.height),
    });
  }
  // Renders arrive with wide empty margins; trim them so the pack fills the
  // card, then give back a little even breathing room. Two passes: some packs
  // sit on a grey studio panel inside a white margin, and the first pass only
  // takes off the white. The second, looser pass takes off the panel.
  const flat = await img.flatten({ background: "#fff" }).toBuffer();
  const trimOnce = (buf, threshold) =>
    sharp(buf).trim({ threshold }).toBuffer().catch(() => buf);
  const trimmed = await trimOnce(await trimOnce(flat, 18), 40);
  const m = await sharp(trimmed).metadata();
  const pad = Math.round(Math.max(m.width, m.height) * 0.04);
  await sharp(trimmed)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#fff" })
    .resize(MAX, MAX, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, `${outName}.webp`));
  return `/catalog-client/${outName}.webp`;
}

await mkdir(OUT_DIR, { recursive: true });
const images = {};
const brands = {};
const added = [];
const report = { used: 0, skippedSame: [], held: [], unused: 0 };

for (const [file, entry] of Object.entries(mapping.images)) {
  const source = path.join(folder, file);

  if (entry.hold) {
    report.held.push(`${file}: ${entry.hold}`);
    continue;
  }
  if (entry.skip) {
    report.unused++;
    continue;
  }

  if (entry.new) {
    const n = entry.new;
    const handle = slug(n.title, n.size ?? null);
    const image = await render(source, n.crop, handle);
    added.push({
      title: n.title,
      ...(n.size ? { size: n.size } : {}),
      brand: n.brand,
      departments: [n.department],
      image,
    });
    report.used++;
    continue;
  }

  // Photo for existing products: every pack size of each title, unless narrowed.
  const targets = catalog.filter(
    (p) => entry.photo.includes(norm(p.title)) && (!entry.sizes || entry.sizes.includes(p.size)),
  );
  if (targets.length === 0) throw new Error(`${file}: no catalogue product titled ${entry.photo.join(", ")}`);

  for (const p of targets) if (entry.brand && p.brand !== entry.brand) brands[p.handle] = entry.brand;

  const worthIt = [];
  for (const p of targets) {
    if (p.image && (await samePictureNoSharper(source, p.image))) report.skippedSame.push(`${p.title} ${p.size ?? ""}`.trim());
    else worthIt.push(p);
  }
  if (worthIt.length === 0) continue;
  const image = await render(source, entry.crop, worthIt[0].handle);
  for (const p of worthIt) images[p.handle] = image;
  report.used++;
}

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(
  "src/data/catalog-overrides.ts",
  `// GENERATED by scripts/build-client-photos.mjs from ${mappingPath}.\n` +
    `// Do not edit by hand: change the mapping and re-run the script.\n` +
    `import type { CatalogOverrides } from "@/lib/catalog-overrides";\n\n` +
    `export const clientOverrides: Omit<CatalogOverrides, "houseBrands"> = ${JSON.stringify(
      { images: sorted(images), brands: sorted(brands), added },
      null,
      2,
    )};\n`,
);

console.log(
  `${report.used} files used: ${Object.keys(images).length} products get a photo, ` +
    `${Object.keys(brands).length} brand fixes, ${added.length} new products.`,
);
console.log(`${report.unused} files not used; ${report.skippedSame.length} photos skipped as already on the site.`);
if (report.held.length) console.log(`\nWaiting on the client:\n  ${report.held.join("\n  ")}`);
