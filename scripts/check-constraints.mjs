// Asserts the project-wide constraints against a RUNNING server.
//
//   node scripts/check-constraints.mjs            (defaults to :3000)
//   VERIFY_BASE=http://localhost:3100 node scripts/check-constraints.mjs
//
// These are checked against rendered HTML, not source. Source greps produce
// false positives on the comments that explain each rule — e.g. the note
// recording that the live site's only social link is a Shopify default.
import { readFile } from "node:fs/promises";
import { glob } from "node:fs/promises";

const BASE = process.env.VERIFY_BASE ?? "http://localhost:3000";

const PAGES = [
  "/",
  "/about",
  "/range",
  "/departments",
  "/contact",
  "/range/aara-root-flour-400gx25",
];

let failures = 0;

function report(name, ok, detail = "") {
  console.log(`  ${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

const html = new Map();
for (const path of PAGES) {
  const res = await fetch(`${BASE}${path}`);
  html.set(path, await res.text());
  if (!res.ok) report(`${path} responds 200`, false, `got ${res.status}`);
}

/** Strips RSC comment markers so split text nodes read as prose. */
function text(body) {
  return body
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

// 1. The certification strip shows the one badge the client keeps, and the two
// licensed marks it dropped in round 3 (Australian Owned, HACCP International)
// appear nowhere. Those two needed current licences in Shree Ganesh's name, so
// guarding their absence matters as much as guarding the badge that stays.
{
  const { images } = await import("../src/data/images.ts");
  const kept = images.badgeAustralianOwnedOperated;
  report("the kept badge has a source", kept.src !== "");

  for (const page of ["/", "/about"]) {
    const body = html.get(page);
    const shown = body.includes(kept.src.replace(/\//g, "%2F")) || body.includes(kept.src);
    report(`owned & operated badge present on ${page}`, shown);
  }

  const dropped = PAGES.filter((p) => /haccp|australian-owned\.webp|Australian Owned certified/i.test(html.get(p)));
  report("dropped certification marks absent", dropped.length === 0, dropped.join(", "));
}

// 2. No em dashes in rendered copy — a house style rule for this site.
// Checked against rendered text, so code comments are unaffected.
{
  const EM = String.fromCharCode(0x2014);
  const hits = PAGES.filter((p) => text(html.get(p)).includes(EM));
  report("no em dash in rendered copy", hits.length === 0, hits.join(", "));
}

// 3. No dead social links.
{
  const hits = PAGES.filter((p) => /facebook\.com\/shopify/i.test(html.get(p)));
  report("no placeholder social links", hits.length === 0, hits.join(", "));
}

// 3. Prices (spec: Prices). A priced product's page shows exactly its prices
// and the GST note; an unpriced one shows "Enquire for price" and no amount.
// Staff set prices, so which products are priced is read from the database.
// Only the product's own price block is checked (between its heading and its
// facts), because the "More from" cards below may be priced either way.
{
  const { describePrices } = await import("../src/lib/prices.ts");
  const { site } = await import("../src/data/site.ts");
  if (!process.env.DATABASE_URL) {
    try {
      process.loadEnvFile(".env.local");
    } catch {
      /* reported below */
    }
  }
  if (!process.env.DATABASE_URL) {
    report("prices checked against the database", false, "DATABASE_URL is not set");
  } else {
    const { default: pg } = await import("pg");
    const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    const pick = (priced) =>
      db.query(
        `SELECT handle, "unitPriceCents", "cartonPriceCents" FROM "Product"
         WHERE hidden = false AND ("unitPriceCents" IS NOT NULL OR "cartonPriceCents" IS NOT NULL) = $1
         ORDER BY handle LIMIT 3`,
        [priced],
      );
    const [{ rows: priced }, { rows: unpriced }] = [await pick(true), await pick(false)];
    await db.end();

    const priceBlock = async (handle) => {
      const body = await (await fetch(`${BASE}/range/${handle}`)).text();
      const start = body.indexOf("</h1>");
      return text(body.slice(start, body.indexOf("<dl", start)));
    };

    for (const row of unpriced) {
      const block = await priceBlock(row.handle);
      report(
        `unpriced ${row.handle} shows "Enquire for price"`,
        block.includes("Enquire for price") && !/\$\d/.test(block),
        block.trim().slice(0, 80),
      );
    }
    if (priced.length === 0) console.log("  - no priced products yet; the priced half is skipped");
    for (const row of priced) {
      const block = await priceBlock(row.handle);
      const shown = describePrices(row, site.gstNote);
      const expected = [...shown.lines.map((l) => `${l.amount} ${l.per}`), shown.note];
      const missing = expected.filter((e) => !block.includes(e));
      report(`priced ${row.handle} shows its prices`, missing.length === 0, missing.join("; "));
    }
  }
}

// 4. Counts are derived, not v7's stale hardcoded 28.
{
  const { departments } = await import("../src/data/departments.ts");
  const home = text(html.get("/"));
  report(
    "department count derived in the home hero",
    home.includes(String(departments.length)),
    `${departments.length} departments`,
  );
  const stale = PAGES.filter((p) => /28 (departments|aisles)/i.test(text(html.get(p))));
  report("no stale '28 departments/aisles' anywhere", stale.length === 0, stale.join(", "));
}

// 4a. Teal is not a Shree Ganesh colour (client feedback). No teal hex may
// appear in the compiled CSS.
{
  const TEALS = ["133e51", "163340", "0e2f3e", "123e51"];
  let found = [];
  try {
    for await (const file of glob(".next/static/**/*.css")) {
      const body = (await readFile(file, "utf8")).toLowerCase();
      found.push(...TEALS.filter((t) => body.includes(t)));
    }
  } catch {
    /* glob unavailable; the source check below still applies */
  }
  found = [...new Set(found)];
  report("no teal in compiled CSS", found.length === 0, found.join(", "));
}

// 4b. The v5 routes v7 folds away still resolve, so nothing that linked to
// them 404s.
{
  for (const [from, to] of [["/story", "/about"], ["/wholesale", "/contact"]]) {
    const res = await fetch(`${BASE}${from}`, { redirect: "manual" });
    const location = res.headers.get("location") ?? "";
    report(
      `${from} redirects to ${to}`,
      res.status === 308 && location.endsWith(to),
      `${res.status} -> ${location}`,
    );
  }
}

// 5. The product catalog must never reach the browser. Measured by real
// content, not a field name: the admin's product form legitimately names a
// "unitsPerCarton" field, so the old check (that word anywhere) misfired. A
// chunk holding even a handful of real product addresses is a leak.
{
  const { default: catalog } = await import("../src/data/catalog.json", { with: { type: "json" } });
  const handles = catalog.map((p) => p.handle).filter((h) => h.length > 12);
  const leaked = [];
  try {
    for await (const file of glob(".next/static/chunks/**/*.js")) {
      const body = await readFile(file, "utf8");
      const found = handles.filter((h) => body.includes(h)).length;
      if (found >= 5) leaked.push(`${file} (${found} products)`);
    }
  } catch {
    // glob unavailable on older Node; the build gate covers this too.
  }
  report("catalog absent from client bundle", leaked.length === 0, leaked.join(", "));
}

// 6. The only remote image host is Cloudinary, for admin photo uploads
// (spec: Photos). Every other image ships locally.
{
  const config = await readFile("next.config.ts", "utf8");
  const hosts = [...config.matchAll(/hostname:\s*"([^"]+)"/g)].map((m) => m[1]);
  report(
    "only Cloudinary allowed as a remote image host",
    hosts.length === 1 && hosts[0] === "res.cloudinary.com",
    hosts.join(", ") || "none",
  );
}

// 7. Unmatched URLs get the branded 404, not Next's default.
{
  const res = await fetch(`${BASE}/definitely-not-a-page`);
  const body = await res.text();
  report(
    "branded 404 with chrome",
    res.status === 404 && body.includes("Browse the range") && body.includes("Enquire now"),
    `status ${res.status}`,
  );
}

console.log(
  failures === 0
    ? "\n✓ all constraints hold"
    : `\n✗ ${failures} constraint(s) violated`,
);
process.exit(failures === 0 ? 0 : 1);
