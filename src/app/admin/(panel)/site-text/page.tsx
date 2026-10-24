import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { resolveSiteText, SITE_TEXT, TEXT_PAGES } from "@/lib/site-text";
import { requireStaff } from "@/lib/staff";
import { SiteTextEditor } from "./site-text-editor";

export const metadata: Metadata = { title: "Site text" };

const slug = (page: string) => page.toLowerCase().replace(/[^a-z]+/g, "-");

/** Where to look at each group's text on the website. */
const PUBLIC_PATH: Record<string, string> = {
  "Every page": "/",
  "Home page": "/",
  "Home and About pages": "/about",
  "About page": "/about",
  "Products page": "/range",
  "Departments page": "/departments",
  "Contact page": "/contact",
  "Order list page": "/order-list",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Every heading and paragraph, grouped by page and section (spec: Site text). */
export default async function SiteTextPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStaff();
  const param = (await searchParams).page;
  const page = TEXT_PAGES.find((p) => slug(p) === param) ?? TEXT_PAGES[1];
  const rows = await prisma.siteText.findMany({ select: { id: true, text: true } });
  const current = resolveSiteText(new Map(rows.map((r) => [r.id, r.text])));
  const entries = SITE_TEXT.filter((e) => e.page === page);

  return (
    <>
      <PageTitle>Site text</PageTitle>
      <p className="mb-4 max-w-[680px] text-[15px] text-body">
        Every heading and paragraph on the website, by page. Each one shows how long it is meant to be; much
        longer text is refused so it cannot break the page. Product details, brands, the top bar, banners and
        business details have their own sections.
      </p>
      <nav aria-label="Pages" className="mb-5 flex flex-wrap gap-2">
        {TEXT_PAGES.map((p) => (
          <Link
            key={p}
            href={`/admin/site-text?page=${slug(p)}`}
            aria-current={p === page ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-[14px] font-bold ${
              p === page ? "border-ink bg-ink text-white" : "border-line-deep bg-white text-ink hover:border-ink"
            }`}
          >
            {p}
          </Link>
        ))}
      </nav>
      {/* Keyed by page so switching pages starts from that page's saved text. */}
      <SiteTextEditor
        key={page}
        publicPath={PUBLIC_PATH[page] ?? "/"}
        entries={entries.map((e) => ({ ...e, current: current[e.id as keyof typeof current] }))}
      />
    </>
  );
}
