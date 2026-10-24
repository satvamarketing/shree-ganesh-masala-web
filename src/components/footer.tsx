import Link from "next/link";
import { FacebookIcon, InstagramIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { cacheLife } from "next/cache";
import { getHouseBrands } from "@/lib/catalog-data";
import { site } from "@/data/site";
import { getBusiness } from "@/lib/site-data";

const COMPANY = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const PRODUCTS = [
  { label: "All products", href: "/range" },
  { label: "Departments", href: "/departments" },
  { label: "Herbs & Spices", href: "/range?department=herbs-and-spices" },
  { label: "Snacks", href: "/range?department=snacks" },
  { label: "Pickles", href: "/range?department=pickles" },
];

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 text-[11.5px] font-extrabold tracking-[2px] text-gold uppercase">
      {children}
    </div>
  );
}

/** The year, read from the clock at most daily (cache components forbid reading it during prerender). */
async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const [brands, year, business] = await Promise.all([getHouseBrands(), currentYear(), getBusiness()]);
  // Only render a social icon when a real handle exists. The live site links
  // to facebook.com/shopify, an unreplaced default — see spec §8.4.
  const socials = [
    { href: business.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: business.instagram, label: "Instagram", Icon: InstagramIcon },
  ].filter((s) => s.href !== "");

  const brandList = brands
    .map((b) => b.name)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");

  return (
    <footer className="bg-red-dark text-footer-text">
      <div className="shell pt-[clamp(48px,6vw,72px)] pb-9">
        <div className="grid gap-10 border-b border-cream/14 pb-10 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
          <div>
            <div className="mb-4.5">
              <Logo height={44} />
            </div>
            <p className="max-w-[300px] text-sm leading-relaxed">
              Herbs &amp; spices since {site.foundedYear}. Our brands:{" "}
              {brandList}.
            </p>
          </div>

          <div>
            <ColumnHeading>Company</ColumnHeading>
            <div className="grid gap-2.5 text-[14.5px]">
              {COMPANY.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-footer-text hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <ColumnHeading>Products</ColumnHeading>
            <div className="grid gap-2.5 text-[14.5px]">
              {PRODUCTS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-footer-text hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <ColumnHeading>Contact</ColumnHeading>
            <div className="grid gap-2.5 text-[14.5px] leading-relaxed">
              <span>
                {business.street},
                <br />
                {business.suburb} {business.state} {business.postcode}
              </span>
              <a
                href={business.phoneHref}
                className="text-footer-text hover:text-white"
              >
                {business.phone}
              </a>
              <a
                href={`mailto:${business.email}`}
                className="text-footer-text hover:text-white"
              >
                {business.email}
              </a>
              <span>
                {business.hours.short}
                {business.hours.note ? (
                  <>
                    <br />
                    {business.hours.note}
                  </>
                ) : null}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 pt-6 text-[13px]">
          <span>
            © {year} {site.legalName}. All rights reserved.
            {business.abn ? ` ABN ${business.abn}.` : ""}
          </span>
          <div className="flex items-center gap-4">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="text-footer-text hover:text-white"
                rel="noopener noreferrer"
                target="_blank"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
