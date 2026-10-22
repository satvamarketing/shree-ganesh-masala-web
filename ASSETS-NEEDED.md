# Assets & content still needed from the client

Everything below is unresolved in the approved design and cannot be sourced
from shreeganesh.com.au. Each ships with a deliberate placeholder, so the site
is complete and shippable as-is — these are quality upgrades, not blockers.

Replacing an image means editing a single entry in `src/data/images.ts` (or
`src/data/brands.ts` for a brand logo). No component changes.

After dropping files into `public/`, run `npm run check:assets` to confirm
every path resolves.

---

## 1. Resolved: the Herbs & Spice logo

The design MCP caps a single file read at 256 KiB, so
`uploads/pasted-1785528957810-0.png` arrived truncated mid-wordmark and the brand
tile fell back to a typographic wordmark. The client supplied the file directly
on 13 Aug 2026; it is in as `public/brands/herbs-and-spices.webp`, with a
transparent background, and every brand tile now carries a real logo.

The same cap also truncated `uploads/badge-australian-owned.png` and all four
`Screenshot 2026-08-01 …png` files. The badge was re-sourced instead — see §4.

**Backgrounds cut out of three more logos.** Amdavadi, Vipul Dudhiya and Henaa
arrived with an opaque panel behind the mark, which showed as a box against the
cream brand tile. All three are now cut out by `npm run build:logos`, which reads
the client's originals from `assets-src/brands/`. Every detail survives: Amdavadi's
white wordmark and monument (they are knocked out of the red shield, so a plain
colour key would have deleted them), its ™, Vipul's arched tagline, tick, swoosh
and both lines of small copy, and Henaa's motif.

Dhiraj was removed from the site entirely in client round 3, along with its
five products, so its logo is no longer needed.

## 2. Photography

| Slot (`src/data/images.ts`) | Where it appears | Subject | Target ratio |
| --- | --- | --- | --- |
| `founder` | About, beside the founder story | Shri Vrajlal Manilal Shah, or the original masala house | 4:5 |

Until it arrives, the About page shows the original site's spice photograph
(`spiceSpoons`), never an empty panel. The four product banners in the home
page slider are the original site's own artwork, including the Vipul Dudhiya
Sweets banner, which carries that brand's logo.

## 3. Copy

- **Henaa** — what the range actually covers, to firm up the brand blurb.
- **ABN** — for the footer (`site.abn` in `src/data/site.ts`).

## 4. Certification badges — resolved

Client round 3 removed the Australian Owned and HACCP International marks, so
their licences no longer need confirming. The strip keeps only the "100%
Australian Owned & Operated" badge, which was built for this site and needs no
licence.

## 4b. Product photos — first batch received

The client's "3D IMAGES" folder (Oct 2026) gave 65 products a new or sharper
photo, 8 their first, and added 23 products. 243 products still have no photo
(86 of them house brand): `docs/photo-request/` lists them, with the file name
to save each photo as. Waiting on the client: which pauva product the Bataka
Poha is, whether Sooji is Semolina Coarse, which chilli powder "Teja HOT" is,
whether the 1kg instant-mix pouches are sold, whether "Milk Toast (Elaichi)"
is also Toast Elaichi, and carton quantities for the 23 new products.

## 5. Catalogue brand labels

The Shopify store tags some third-party lines as Shree Ganesh, so the site does
too: Century Meat and Momo Masala, Aji No Moto, Tata Salt and Tata Cooking Soda
among them. The home page's product rows avoid them, but they still show a
"Shree Ganesh" tag in the range. Worth correcting at the source before the next
catalogue import.

## 6. Social

- Real Facebook and Instagram handles. The current site links to
  `facebook.com/shopify`, an unreplaced Shopify default, so social links are
  hidden entirely until `site.social` is filled in.

---

## Catalog refresh

The 1174-product catalog and its images are imported from the live Shopify
store and committed. To refresh:

```bash
rm -rf public/catalog public/departments   # only for a true re-pull
npm run import:catalog
npm run check:assets
```

Image downloads skip files already on disk, so re-running without deleting is
fast and only picks up new products.
