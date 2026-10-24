import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Card, Notice, PageTitle, SectionTabs } from "@/components/admin/ui";
import { listBrands } from "@/lib/brand-store";
import { requireStaff } from "@/lib/staff";
import { AddBrand } from "./brand-forms";

/** Departments and brands share one entry in the admin bar. */
const TABS = [
  { href: "/admin/departments", label: "Departments" },
  { href: "/admin/brands", label: "Brands" },
];

export const metadata: Metadata = { title: "Brands" };

type Listed = Awaited<ReturnType<typeof listBrands>>["own"][number];

function BrandItem({ brand }: { brand: Listed }) {
  return (
    <li>
      <Link href={`/admin/brands/${brand.id}`} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-red">
        <Card className="flex items-center gap-4 !p-3 transition-colors hover:border-ink">
          {brand.isHouseBrand ? (
            <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
              {brand.logoUrl ? <Image src={brand.logoUrl} alt="" fill sizes="80px" className="object-contain p-1.5" /> : null}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-bold text-ink">{brand.name}</span>
            <span className="block text-[14px] text-muted">
              {brand.products === 0 ? "No products" : `${brand.products} ${brand.products === 1 ? "product" : "products"}`}
              {brand.products > brand.visibleProducts ? ` · ${brand.products - brand.visibleProducts} hidden` : ""}
              {brand.isHouseBrand && !brand.logoUrl ? " · no logo" : ""}
            </span>
          </span>
        </Card>
      </Link>
    </li>
  );
}

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [{ own, others }, sp] = await Promise.all([listBrands(), searchParams]);
  return (
    <>
      <SectionTabs tabs={TABS} current="/admin/brands" />
      <PageTitle>Brands</PageTitle>
      {typeof sp.deleted === "string" ? (
        <div className="mb-5"><Notice tone="success">Deleted the brand &ldquo;{sp.deleted}&rdquo;.</Notice></div>
      ) : null}
      <AddBrand />
      <h2 className="mb-1 text-[18px] font-bold text-ink">Our own brands</h2>
      <p className="mb-3 text-[14.5px] text-muted">Shown with their logos on the home, about and range pages.</p>
      <ul className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {own.map((b) => <BrandItem key={b.id} brand={b} />)}
      </ul>
      <h2 className="mb-1 text-[18px] font-bold text-ink">Other brands we stock</h2>
      <p className="mb-3 text-[14.5px] text-muted">Shown by name on their products and in the range filter.</p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {others.map((b) => <BrandItem key={b.id} brand={b} />)}
      </ul>
    </>
  );
}
