import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandCard } from "@/components/brand-card";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { FilterChips } from "@/components/catalog/filter-chips";
import { Pagination } from "@/components/catalog/pagination";
import { SearchBox } from "@/components/catalog/search-box";
import { ProductCard } from "@/components/product-card";
import { Button, Eyebrow } from "@/components/ui";
import { enquireHref } from "@/data/site";
import { getDepartments, getHouseBrands, getProducts } from "@/lib/catalog-data";
import { brandFilterOptions, IMPORTED, queryProducts } from "@/lib/catalog-query";
import { hasPrice } from "@/lib/prices";
import { getBusiness } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const departments = await getDepartments();
  return {
    title: "Our Products",
    description: `Every product we stock across ${departments.length} departments: Shree Ganesh spices, flours, pickles, snacks and sweets, and more. Wholesale pricing for everyone.`,
    // Filtered views canonicalise to the base page so they do not compete in
    // the index with one another.
    alternates: { canonical: "/range" },
  };
}

type SearchParams = Promise<{ [k: string]: string | string[] | undefined }>;

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function RangePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [products, departments, brands] = await Promise.all([
    getProducts(),
    getDepartments(),
    getHouseBrands(),
  ]);

  return (
    <>
      <section className="border-b border-line bg-sand">
        <div className="shell py-[clamp(40px,4.5vw,64px)]">
          <Eyebrow className="mb-3.5">{products.length.toLocaleString("en-AU")} products</Eyebrow>
          <h1
            className="mb-4.5 max-w-[720px] font-serif text-[clamp(38px,4.6vw,62px)] leading-[1.06] font-normal text-ink"
            style={{ textWrap: "pretty" }}
          >
            Our Products
          </h1>
          <p className="max-w-[560px] text-[clamp(15.5px,1vw,17px)] leading-[1.65] text-body">
            Our brands and more, across {departments.length} departments.
            Wholesale pricing for everyone.
          </p>
        </div>
      </section>

      <section className="shell py-[clamp(34px,4vw,52px)]">
        <div className="mb-[clamp(34px,4vw,52px)] grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <BrandCard key={b.slug} brand={b} withBlurb />
          ))}
        </div>

        {/* Search, filters and results depend on the query string, which only
            exists at request time; everything above is prerendered. */}
        <Suspense fallback={<div className="min-h-[1200px]" aria-busy="true" />}>
          <RangeResults searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="shell pb-[clamp(44px,5vw,70px)]">
        <div className="grid items-center gap-8 rounded-[26px] bg-red p-[clamp(32px,4vw,52px)] [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
          <div>
            <h2 className="mb-3 font-serif text-[clamp(26px,2.8vw,36px)] leading-[1.15] font-normal text-white">
              Wholesale pricing for everyone
            </h2>
            <p className="text-base leading-[1.65] text-white/85">
              Fast, free local delivery on all orders over $500.
            </p>
          </div>
          <div className="justify-self-start">
            <Button href={enquireHref} variant="gold">
              Enquire now
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

async function RangeResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, products, departments, business] = await Promise.all([
    searchParams,
    getProducts(),
    getDepartments(),
    getBusiness(),
  ]);
  const brandOptions = brandFilterOptions(products);
  const departmentOptions = [
    { value: "all", label: "All departments" },
    ...departments.map((d) => ({ value: d.slug, label: d.name })),
  ];
  const q = one(sp.q) ?? "";
  const department = one(sp.department) ?? "";
  const brand = one(sp.brand) ?? "";
  const pageParam = Number(one(sp.page) ?? 1);

  const result = queryProducts(products, {
    q,
    department,
    brand,
    page: Number.isFinite(pageParam) ? pageParam : 1,
  });

  function hrefFor(page: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (department) params.set("department", department);
    if (brand) params.set("brand", brand);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/range?${qs}` : "/range";
  }

  const applied = [
    brand
      ? {
          param: "brand",
          label:
            brand === IMPORTED
              ? "Imported brands"
              : (brandOptions.find((o) => o.value === brand)?.label ?? brand),
        }
      : null,
    department
      ? {
          param: "department",
          label:
            departments.find((d) => d.slug === department)?.name ?? department,
        }
      : null,
    q ? { param: "q", label: `“${q}”` } : null,
  ].filter((f): f is { param: string; label: string } => f !== null);

  return (
    <>
      <div className="flex flex-col gap-5">
        <SearchBox initial={q} total={products.length} />
        <FilterChips options={brandOptions} active={brand} param="brand" label="Filter by brand" />
        <FilterChips
          options={departmentOptions}
          active={department}
          param="department"
          label="Filter by department"
        />
        <ActiveFilters applied={applied} />
      </div>

      <div className="mt-8 mb-6 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted">
        <span>
          {result.total.toLocaleString("en-AU")}{" "}
          {result.total === 1 ? "product" : "products"}
          {result.pageCount > 1 ? ` · page ${result.page} of ${result.pageCount}` : ""}
        </span>
        {business.gstNote && result.items.some(hasPrice) ? <span>{business.gstNote}</span> : null}
      </div>

      {result.total === 0 ? (
        <div className="rounded-[24px] border border-line bg-sand px-8 py-14 text-center">
          <p className="mb-1.5 font-serif text-2xl text-ink">
            No products match those filters.
          </p>
          <p className="mb-7 text-[15.5px] text-muted">
            Try a different department, or search for a product name.
          </p>
          <Button href="/range" variant="red">
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(230px,1fr))]">
          {result.items.map((product) => (
            <ProductCard key={product.handle} product={product} />
          ))}
        </div>
      )}

      <Pagination page={result.page} pageCount={result.pageCount} hrefFor={hrefFor} />
    </>
  );
}
