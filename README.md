# Shree Ganesh

Trade website for Shree Ganesh — a wholesale distributor of Indian pantry
goods with five house brands, distributing from Acacia Ridge, Brisbane.

**This is deliberately not e-commerce.** There is no cart, no checkout and no
prices. Every buying intent routes to an enquiry on the contact page ("Enquire
now", and "Enquire" on each product, which prefills the subject). Trade accounts
were dropped in client round 2: Shree Ganesh does not offer them, so there is no
account application anywhere on the site.

**Client round 2 (Sep 2026)** restructured the site after
[Sagoon Group](https://sagoongroup.com.au/about-us/): a plain distributor site
focused on who Shree Ganesh is, what it does and what it makes, with all copy
taken from the original shreeganesh.com.au and tightened. The top strip and the
home page's banner slider are the original site's, and v7's chapters (the
house, the dabba, trade school, the rhythm, the aisle) are gone.

**Client round 3 (Oct 2026):**
- "Spices, not masalas": the general wording says spices. The 1969 product name
  "Shree Ganesh Masala" and "the ready masala market" stay, as history.
- The home page's product rows are now "Our Specialities": seven swipeable rows
  of up to 12, in the client's order (`showcase` in `src/data/story.ts`). The
  ghee and cold pressed oil row and the Amdavadi frozen snacks row show a
  "coming soon" card until those products are in the catalogue, then fill
  themselves.
- Dhiraj is dropped entirely. The importer skips it (`DROPPED_BRANDS`).
- The Australian Owned and HACCP badges are removed; the strip keeps the
  unlicensed "100% Australian Owned & Operated" badge.
- Address is Shed 3/32 Success St; hours are 10am to 3:30pm, weekends closed.
- The client's own product photos (Oct 2026) are applied over the Shopify
  import, never written into it: run
  `node scripts/build-client-photos.mjs "<their folder>"`. The mapping in
  `assets-src/client-photos-2026-10.json` says what each file is (a photo,
  a new product, or unused); the script writes `public/catalog-client/` and
  the generated `src/data/catalog-overrides.ts` (photos, brand fixes read off
  the packs, added products), which `src/data/catalog.ts` applies. An override
  for a product that no longer exists fails the build. Department counts are
  computed from the final list, not taken from the import.
- The client's 11 product videos (Oct 2026) play from a "Watch Our Videos"
  row on the home page and, for the seven products on the site, on each pack
  size's product page. Build them with
  `node scripts/build-videos.mjs "<their folder>"`: the mapping in
  `assets-src/videos-2026-10.json` gives each file a slug and poster frame,
  and the script writes `public/videos/<slug>.mp4` (H.264, CRF 20, full
  1080x1920, audio copied untouched) and `<slug>.webp` posters, scoring every
  encode with VMAF and failing below 95. Titles, order and product links are
  in `src/data/videos.ts`; `npm run check:assets` checks the files and links.

Built from `Shree Ganesh Trade v7`
(`design/shree-ganesh-trade-v7.reference.html`), with the catalog and imagery
grounded in real data pulled from shreeganesh.com.au.

**Palette note.** v7 was designed on a deep teal ground. The client has since
confirmed teal is not a Shree Ganesh colour, so the site is white-ground with
brand red carrying the header, footer and feature blocks, gold as the accent,
and near-black text. `npm run check:constraints` fails if any teal hex reappears
in the compiled CSS.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
Resend for form delivery · Vitest · Playwright for page verification.

No database, no auth, no CMS — nothing in the product needs them.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and serve |
| `npm test` | Unit tests (pack parser, catalog query, showcase picker, form validation) |
| `npm run lint` | ESLint |
| `npm run check:assets` | Asserts every image path in data resolves on disk |
| `npm run check:constraints` | Asserts the project-wide rules against a running server |
| `npm run import:catalog` | Re-imports the catalog from Shopify |
| `npm run build:covers` | Rebuilds the overridden department cover images |

### Environment

Copy `.env.example` to `.env.local`. All three variables are optional in
development:

- `RESEND_API_KEY` — **unset by default.** The form handlers log the submission
  to the server console and return success, so the site runs locally and in
  preview without secrets. Set it in production or no mail is sent.
- `FORM_TO_EMAIL` — where submissions go. Defaults to `info@shreeganesh.com.au`.
- `NEXT_PUBLIC_SITE_URL` — used for canonical URLs, the sitemap and JSON-LD.

## Routes

| Route | Rendering | Notes |
| --- | --- | --- |
| `/` | Static | Banner slider, benefits, who we are, what we do, five product rows, departments, brands, why choose us, contact block |
| `/about` | Static | Welcome and founder story, vision, what we do, why choose us, brands |
| `/range` | Dynamic | Full 1169-product catalog, filtered from `searchParams` |
| `/range/[handle]` | SSG | One page per product, 1169 of them |
| `/departments` | Static | Index of all 30 stocked departments |
| `/contact` | Static | Enquiry form + map; `?subject=` prefills a product enquiry |

`/story` and `/wholesale` are 308 redirects to `/about` and `/contact`, so old
links keep working.

`/range` is dynamic on purpose. Filtering happens on the server so the catalog
never reaches the browser — a check in `check:constraints` fails the build
process if product data ever leaks into a client chunk.

## The catalog

`src/data/catalog.json` (1174 products) and `src/data/departments.ts` (30
departments) are **generated and committed**, along with their images under
`public/catalog/` and `public/departments/`. The built site therefore has no
runtime dependency on Shopify and keeps working after that store is retired.

To refresh:

```bash
npm run import:catalog     # skips images already on disk
npm run check:assets
# commit the changed data files and images
```

Delete `public/catalog/` and `public/departments/` first to force a true
re-pull.

Two things the importer handles that are worth knowing about:

- **`vendor` is not a brand.** On this store it holds the seller
  (`Shree Ganesh`) or the manufacturer (`Harihar Foods`), so using it as a
  brand label marked 285 third-party items — brooms, cookware, photo frames —
  as house-brand lines. Brand comes from the title and product type only, and
  `isHouseBrand` is derived from the resolved brand so the two cannot disagree.
- **The store's "Image Available On Request" graphic is rejected.** 131
  products carried it as their photo. Those fall through to a typographic
  fallback tile instead. Any new placeholder variant is reported at the end of
  an import rather than silently accepted.

Pack size and carton quantity are parsed from product titles
(`Ganesh Aara Flour 400gx25`). About 60% of titles carry both; the rest carry a
size only or neither. The parser fills what it can and the UI omits the field
rather than guessing.

## Deviations from the design

Recorded in full in `docs/superpowers/specs/2026-08-01-shree-ganesh-retail-design.md` §8.
The two worth flagging here:

- **The trust strip carries one badge**: "100% Australian Owned & Operated",
  built for this site and needing no licence. The official Australian Owned and
  HACCP International marks were shown in round 2 and removed in round 3 at the
  client's direction; `check:constraints` fails if either reappears.
- **Showcase rows pick their products explicitly.** The importer marks some
  third-party lines as house brand (Century masalas, Aji No Moto, Tata Salt), so
  each home-page row in `src/data/story.ts` sets a `prefer` pattern naming the
  genuine lines it leads with. See `src/lib/showcase.ts`.
- **The catalog was kept.** v7 drops the product range entirely, but 1169
  indexable product pages are the site's strongest search surface for a
  distributor, so `/range`, `/departments` and the product pages stay, in the
  same palette and linked from the nav.
- **Two department covers are overridden.** `src/data/department-overrides.ts`
  replaces the imported Shopify stock photos for Instant Food and Health &
  Hygiene with composites of real packshots from those departments, built by
  `npm run build:covers`.

## Outstanding client content

`ASSETS-NEEDED.md` lists everything still needed — four photographs, the Herbs &
Spices logo blocked by a tooling file-size cap, the festival dates to confirm,
the Henaa blurb, the ABN, real social handles, and the two certification
licences. Every one ships with a deliberate placeholder, so the site is complete
and shippable as-is.

## Verification

```bash
npx tsc --noEmit && npm test && npm run lint && npm run check:assets && npm run build
npm start &                                   # or: npm run dev
npm run check:constraints
node scripts/verify-pages.mjs / /about /range /departments /contact
```

`verify-pages.mjs` drives the system Chrome via Playwright and checks each page
at 375 / 768 / 1280 / 1600 for horizontal overflow, images that never decoded
or render at zero size, failed requests and console errors. Pass `--shots` to
write screenshots to `.verify/`.
