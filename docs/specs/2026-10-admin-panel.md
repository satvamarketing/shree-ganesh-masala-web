# Spec: Shree Ganesh admin panel

Status: **in progress** (milestones 1 to 4 built) · Branch: `admin-panel` (built on `client-round-3`) · Written 2026-10-22

Decisions come from three grilling sessions with the developer (Vrund) on
2026-10-22. Hosting is deliberately undecided; nothing in this spec depends on it.

## Problem Statement

Shree Ganesh's website is maintained entirely in code. Every change the shop
wants (a new photo, a new product, a corrected brand, new opening hours, a
reworded heading) has to be sent to the developer as screenshots, Word
documents or spreadsheets, and waits for a developer to apply it and redeploy.
This round alone, 243 products still have no photo, 23 products were added by
hand from a folder of images, and the client is waiting on answers it cannot
give itself.

The site also cannot take anything back from visitors. The enquiry form sends
an email (not yet connected) and keeps no record, there are no prices for a
buyer to see, and a buyer who wants twenty products has to type them all into
one message.

## Solution

An admin area inside the existing website, at `/admin`, where named Shree
Ganesh staff log in and manage the site themselves from a laptop or a phone:
products (including photos taken on the phone and uploaded on the spot, and
prices), the home page specialities, departments, brands, the top bar, banners,
every heading and paragraph, and business details. Changes appear on the public
site within seconds.

Visitors see prices where the shop has set them, and can build an order list:
pick products and quantities, see an estimated total, and send it as one
enquiry. Every enquiry and order list lands in an inbox in the admin, with a
status and a print view for picking, and is emailed to the shop and copied to
the buyer.

The products, photos and copy the site has today move into the database once.
From then on the admin is the only source; the Shopify importer and the
client-photo override script are retired.

## User Stories

**Staff accounts**

1. As the owner, I want to log in with my email and a password, so that only Shree Ganesh staff can change the website.
2. As the owner, I want to add a staff member by email, so that they can help keep the website up to date.
3. As the owner, I want to remove a staff member, so that someone who leaves can no longer change the website.
4. As a staff member, I want to reset a forgotten password from an emailed link, so that I am not locked out.
5. As a staff member, I want to stay logged in on my phone for a reasonable time, so that I am not typing my password on every visit.
6. As the owner, I want repeated wrong passwords to be slowed down, so that nobody can guess their way in.
7. As the owner, I want the admin hidden from Google, so that it never appears in search results.

**Products**

8. As a staff member, I want to search products by name, so that I can find one among roughly 1,200 quickly.
9. As a staff member, I want to filter products by department, brand, and "no photo" or "no price", so that I can work through what is missing.
10. As a staff member, I want to edit a product's name, brand, departments, pack size, units per carton and description, so that the website matches what we sell.
11. As a staff member on the warehouse floor, I want to take a photo with my phone camera and attach it to a product in one step, so that I can clear the missing-photo list while walking the shelves.
12. As a staff member, I want to replace or remove a product's photo, so that out-of-date packaging is not shown.
13. As a staff member, I want to set a unit price and/or a carton price, so that buyers can see what things cost.
14. As a staff member, I want to leave both prices empty, so that the product shows "Enquire for price" instead.
15. As a staff member, I want to add a new product, so that new lines (such as our ghee and cold pressed oils) appear on the website.
16. As a staff member, I want to hide a product without deleting it, so that a line we have paused disappears from the site and can come back later.
17. As a staff member, I want to delete a product, so that a discontinued line is gone for good.
18. As a staff member, I want the website address of a product to stay the same when I rename it, so that old links and Google results keep working.

**Bulk edit**

19. As a staff member, I want to download every product as an Excel file, so that I can fill in prices for hundreds of products at once.
20. As a staff member, I want to upload that Excel file back, so that my changes are applied in one go.
21. As a staff member, I want to see exactly what an upload will change before it is saved, so that a mistake in the file does not silently damage the website.
22. As a staff member, I want an upload with an invalid price or an unknown product to be refused with the row and reason shown, so that I can fix the file and try again.

**Home page specialities**

23. As a staff member, I want to choose which products appear in each specialities row, and in what order, so that the home page leads with what we want to sell.
24. As a staff member, I want to rename a row, change its subtitle, add a row or remove one, so that the specialities follow our range.
25. As a staff member, I want a row with no products to show "Coming soon, enquire now", so that a range we are about to launch can be announced.

**Departments, brands, top bar, banners**

26. As a staff member, I want to add or rename a department and change its cover photo, so that the departments page matches how we organise our stock.
27. As a staff member, I want to edit a brand's name, logo and description, so that each brand is presented correctly.
28. As a staff member, I want to edit, reorder, add or remove the rotating messages in the red top bar, and choose what each links to, so that it promotes what matters this month.
29. As a staff member, I want to upload, reorder, link and remove home page banners, so that the opening slider shows current promotions.

**Site text and business details**

30. As a staff member, I want to edit every heading and paragraph on the website, grouped by page and section, so that I do not need to send the developer a document.
31. As a staff member, I want each text field to tell me its recommended maximum length, and refuse text far beyond it, so that I cannot break the page layout by accident.
32. As a staff member, I want to change our phone, email, address and trading hours in one place, so that they update everywhere on the website at once.
33. As a staff member, I want to set the GST note shown with prices, so that prices are presented the way our accountant advises.

**Prices and the order list (visitors)**

34. As a buyer, I want to see a product's unit price and/or carton price, so that I know what it costs before I enquire.
35. As a buyer, I want "Enquire for price" where no price is set, so that I know I can still ask.
36. As a buyer, I want to add products to an order list from the product page and from product cards, so that I can build one order while browsing.
37. As a buyer, I want to choose cartons or single units for each line, so that I can order the way I sell.
38. As a buyer, I want to change quantities and remove lines, so that the list matches what I need.
39. As a buyer, I want to see an estimated total for priced lines, with unpriced lines marked "price on request", so that I have a rough idea of the cost.
40. As a buyer, I want my order list kept on my device if I leave and come back, so that I do not lose it, without having to create an account.
41. As a buyer, I want to send my order list with my name, phone and email (and optionally my business, suburb and notes), so that the shop can prepare a quote.
42. As a buyer, I want a thank-you screen and an email copy of what I sent, so that I have a record.

**Enquiries and order lists (staff)**

43. As a staff member, I want every contact enquiry and order list saved in one inbox, newest first, so that nothing depends on an email arriving.
44. As a staff member, I want to be emailed when one arrives, so that we respond quickly.
45. As a staff member, I want to mark each one New, Quoted, Completed or Cancelled, so that the inbox works as a simple order book.
46. As a staff member, I want to print an order list for picking, so that the warehouse can work from paper.
47. As a staff member, I want an order list to keep the product names and prices as they were when it was sent, so that later edits do not change what the buyer asked for.
48. As a staff member, I want to search and filter the inbox by status and type, so that I can find a past enquiry.

**Newsletter**

49. As a staff member, I want to see newsletter subscribers and export them to Excel, so that I can email them from our usual mail tool.

**Moving to the database**

50. As the developer, I want today's products, photos, brand fixes, added products, specialities, copy and settings moved into the database exactly once, so that nothing the client has approved is lost.
51. As the developer, I want the public site to look the same before and after the move, so that the move is invisible to visitors.

## Implementation Decisions

**Architecture**
- The admin lives inside the existing Next.js 16 site (App Router), following the developer's Aditya Computer pattern: Postgres via Prisma 7, mutations through Server Actions, data reads through a server-only data layer.
- **Next.js 16.4.x.** The site started on 16.2.10, where admin navigations intermittently stalled (12 of 72 product-list filter clicks did nothing; 0 of 72 on 16.4.3) and a form action's transition sometimes never finished after a revalidating action (the save succeeded; the button stayed on "Saving…"). Upgraded during milestone 2.
- **Server Actions are called directly from event handlers, never as form actions** (`<form action>` / `useActionState`), and what the screen shows after a save comes from the component's own state. This was the workaround on 16.2.10 and stays the house pattern: it does not depend on the action's re-render reaching the page. After a change that needs a fresh list (a delete, a staff change), the page opens with the outcome in its address (`?deleted=…`).
- **Prisma is pinned to the stable 7.10.x line** (npm's `latest` tag currently points at an 8.0 release candidate), with the v7 generator and the `@prisma/adapter-pg` driver adapter.
- Development uses the developer's local `dev-postgres` container with a new `shree_ganesh` database. Production Postgres is chosen with the host; any standard Postgres works.
- **Hosting is undecided and nothing may depend on it.** No host-specific storage, cron or edge features.

**Authentication**
- Better Auth (1.7.x) with email + password, its Prisma adapter, database sessions, and its rate limiting on sign-in.
- Named accounts with equal rights; no roles. Staff are added and removed by an existing staff member from the admin; there is no public sign-up. The first account is created by a one-off seed command.
- Password reset by emailed link (Resend).
- Every admin page and every Server Action checks the session on the server. The admin layout alone is not trusted as the guard.
- `/admin` is `noindex`, disallowed in robots.txt and excluded from the sitemap.
- A proxy (`src/proxy.ts`) redirects signed-out requests for `/admin` to sign-in before anything renders. It only checks a session cookie is present; the real check is `requireStaff()` on the server.

**Photos**
- Uploaded to Cloudinary (works on any host; resizing built in), as in Aditya Computer.
- Uploads go **straight from the browser to Cloudinary with a server-signed upload**, not through a Server Action, because phone photos exceed Server Action body limits.
- Existing photos stay where they are (`public/catalog`, `public/catalog-client`); a product's image is a URL that may be local or Cloudinary. Next.js image optimisation allows the Cloudinary host only.

**Data model** (the shape; names may change in implementation)
- Product: handle (unique; the public URL; never changes on rename), title, brand, departments (many-to-many), pack size, units per carton, description, image URL, unit price and carton price (integer cents, both optional), hidden flag, timestamps.
- Brand: name, slug, logo URL, description, house-brand flag, order.
- Department: name, slug, cover image URL, order.
- Speciality row: title, subtitle, optional "view all" department, order; its products as an ordered list.
- Top-bar message: label, link, icon, order. Banner: image URL, alt text, link, order.
- Site text: one row per editable heading or paragraph that has no better home, keyed by a stable ID (reusing the client's Word content sheet IDs, e.g. `H9`, where one exists), with page, section, label and recommended maximum length.
  *(Changed during build, milestone 4.)* The list of editable texts (ID, page, section, label, recommended length and the original wording) lives in code, `src/lib/site-text.ts`, beside the pages that render it; the database stores only text staff have changed. Until someone edits, the site reads exactly as before, and every field can be put back to its original. Text up to half again over the recommended length is accepted with a warning; beyond that it is refused, as is empty text. Sentences next to worked-out values (counts, the brand list) are edited without those values. Speciality titles, brand descriptions, top-bar messages and business details are not site text; they live in their own models above.
- Business details: a single row (phone, email, address, hours, hours note, GST note, free-delivery threshold).
  *(Built in milestone 4.)* Hours are stored as open days plus one opening and closing time; the site's wording ("Mon–Fri 10am – 3:30pm", "Closed weekends") and Google's opening hours are both worked out from them, so they cannot disagree. The row also holds an optional ABN and Facebook and Instagram pages. The free-delivery threshold is not a field: "$500" appears only inside sentences staff edit as site text. The map on the Contact page is fixed to Success St; a move needs it changed in code.
- Enquiry: a number staff can quote (from #1001), type (contact or order list), name, email, phone, optional business, suburb, subject and message/notes, status (new, quoted, completed, cancelled), timestamps. Order lines are a snapshot: product reference (nullable if later deleted), product title, unit or carton, quantity, and the price at the time.
- Subscriber: email, date.
- Better Auth's own user, session, account and verification tables.

**Freshness**
- Next.js 16 cache components are on. Public pages read through cached functions tagged by entity (the catalogue is one tag, `catalog`; text and settings get their own in milestone 4). Each admin save calls `updateTag` for the tags it touched, so changes show within seconds without rebuilding the site.
- As a backstop, cached public reads also refresh a minute after a visit. Next.js's page cache (16.2, and still 16.4.3 per its source) stamps a page when it finishes rendering, so a page that started rendering just before a save and finished just after keeps the old content; without the backstop that lasted until the next save (reproduced during milestone 2 with quick row moves). With it, the worst case is about a minute.
- Anything that depends on the request (the products page's search and filters, the admin's session) renders inside Suspense; everything else is prerendered.

**Prices**
- Stored in integer cents. One pure module turns a product's two optional prices into what the visitor sees: carton price, unit price, both, or "Enquire for price", in AUD, followed by the site-wide GST note. No GST is calculated.
- The site-rules check that fails if any price renders is reversed into one that checks priced products show prices and unpriced products show "Enquire for price".
- *(Built in milestone 3.)* The carton price is shown first, then the unit price ("each"). The GST note appears once per list of cards and under a product page's prices, only where something is priced; until milestone 4 it is a constant in `site.ts` ("Prices include GST where applicable."). Priced product pages carry schema.org offers matching what is shown; unpriced ones have none.

**Order list**
- Kept in the visitor's browser (local storage) until sent; no customer accounts.
- One pure module computes the estimate: line totals for priced lines in the chosen unit, "price on request" for the rest, and the total of priced lines only, labelled as an estimate.
- Sending validates required fields on the server, stores the enquiry with snapshot lines, emails the shop and the buyer, and clears the list.
- *(Built in milestone 3.)* The browser keeps only product, unit and quantity; names and prices are looked up fresh when the list is shown and again by the server when it is sent, so a browser can never set a price. A product and unit make one line (2 cartons and 6 units of one product are two lines). A product hidden or deleted while in a list leaves it with a note. The header shows the list with its line count on every page. Cartons are the default unit unless only a unit price is set.

**Excel import and export**
- Export: every product with its editable fields and prices, one row per product, keyed by handle.
- Import is two steps: a pure module compares the uploaded rows with the current products and returns a change list plus row-level errors (unknown handle, malformed price, negative price, unknown department or brand); the admin shows the changes, and nothing is saved unless there are no errors and the staff member confirms.

**Migration**
- Each part of the site moves into the database in the milestone that makes it editable, so nothing sits in the database without an editor and each move is checked against the live pages on its own. Milestone 1 moved the catalogue (brands, departments, products, speciality rows with their current picks); site copy, banners, top-bar messages and business details move in milestone 4. *(Changed during build, 2026-10-22: originally one move for everything.)*
- A pure module turns today's data into seed rows; a script writes them. The seed refuses to run against a non-empty database and checks the row counts it reads back. A parity script compares every product, field by field, with the code-based source.
- Brand names that differ only in capitals are one brand, spelled as most products spell it (Shopify has both "Dabur" and "dabur"). Two different names that would share a URL slug stop the seed.
- `catalog.json`, the client-photo overrides and the Shopify importer stay until the production database is seeded at launch, because they are the seed's source; they are removed after that. The public site already reads only from the database.
- Products are sorted in JavaScript, not by the database, so their order does not depend on a host's Postgres collation.

**Email**
- Resend, for password resets, new-enquiry alerts and the buyer's copy. Without an API key (development), emails are logged instead of sent, as the forms already do.
- The enquiry is saved before any email is sent; a failed email is logged and never fails the visitor's submission. The sender's copy repeats what they typed, so one address gets at most three copies an hour (counted in the database): otherwise the forms could relay messages to other people's inboxes from the shop's address.

**Admin interface**
- Brand red and gold, plain tables and forms with search, usable on a phone at 375px, including the camera upload.
- *(Built in milestone 4.)* Banners are cropped in the browser to the slider's shape (2400 by 821) before upload, so the preview is what visitors see; the slider shows no arrows or dots for one banner and nothing for none. Newsletter sign-ups are stored once per address (lower case) and no longer emailed to the shop.
- Navigation: Products, Specialities, Enquiries, Site text, Business details, Banners & top bar, Departments & brands, Newsletter, Staff.
  *(Built in milestone 4.)* A slim red bar (logo, View site, Sign out) over a grouped sidebar: Dashboard and Enquiries, then Catalogue (Products, Specialities, Departments & brands), Website (Banners & top bar, Site text, Business details) and People (Newsletter, Staff). Below laptop width the same groups sit behind a Menu button. Pages that share an entry have tabs.

**Order of work**, each a usable milestone:
1. Foundation: database, migration, login, admin shell, public site reading from the database.
2. Products: editing, photos, prices, hide and delete, Excel export and import, specialities, departments, brands, top bar.
3. Enquiries and order list: public order list and prices, inbox, statuses, print view, emails.
4. Site text, business details, banners, newsletter.
5. Launch (with the chosen host): production database, Cloudinary and Resend accounts, domain.

## Testing Decisions

- A good test checks behaviour through a module's public function, with expected values written out by hand from the spec, never recomputed the way the code does. Prior art: `src/lib/showcase.test.ts`, `src/lib/catalog-overrides.test.ts`, `src/lib/catalog-query.test.ts`.
- The four agreed seams, each a pure module tested with Vitest:
  1. **Price display:** unit / carton / both / neither → the exact text shown, including the "Enquire for price" case and cent rounding.
  2. **Order-list estimate:** lines with cartons or units, priced and unpriced → line totals, the estimate total, and which lines are "price on request".
  3. **Excel import:** uploaded rows vs current products → the change list and the row errors that block saving.
  4. **Migration:** today's data (import + overrides + copy + settings) → seed rows, with every product, photo, brand fix, added product and speciality pick accounted for.
- End to end, the existing checks keep running: the site rules check (with the price rule reversed and the image-host rule allowing Cloudinary only) and the page checker at four widths. The page checker also runs against the database-backed site before and after the migration, to show the public site is unchanged.
- Server Actions and auth are not unit-tested; they are thin wiring over the tested modules and Better Auth, and are covered by the page checks and manual testing on a phone.

## Out of Scope

- Online payment, checkout or customer accounts.
- Roles and permissions beyond "staff can do everything".
- An activity log of who changed what.
- GST calculation, stock levels and multiple price lists.
- Product photo galleries (one photo per product).
- Choosing the host, creating production accounts, and going live on shreeganesh.com.au (milestone 5 is planned here but needs the hosting decision).
- Ongoing sync with Shopify.

## Further Notes

- Accounts needed only at launch: production Postgres (with the host), Cloudinary, and Resend with the domain verified. Development needs none of them.
- Vercel's free plan does not allow commercial use (checked 2026-10-22); if Vercel is chosen it must be Pro.
- The client's open answers (Bataka Poha, Sooji, "Teja HOT" chilli, the 1kg instant-mix pouches, Milk/Elaichi toast, carton quantities for the 23 new products) can be resolved by the client in the admin once milestone 2 ships.
- The Word content sheet and the photo-request spreadsheet become unnecessary once milestones 2 and 4 ship; the access guide is rewritten as an admin guide at launch.
- The GitHub repository is public; making it private is recommended before admin code lands on `main`.
