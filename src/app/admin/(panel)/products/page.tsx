import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, Card, Notice, PageTitle } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/prices";
import { ADMIN_FILTERS, type AdminFilter, searchAdminProducts } from "@/lib/product-store";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Products" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStaff();
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const filter = (one(sp.filter) in ADMIN_FILTERS ? one(sp.filter) : "all") as AdminFilter;
  const department = one(sp.department);
  const page = Number(one(sp.page)) || 1;
  const deleted = one(sp.deleted);

  const [result, departments] = await Promise.all([
    searchAdminProducts({ q, filter, department, page }),
    prisma.department.findMany({ orderBy: { position: "asc" }, select: { slug: true, name: true } }),
  ]);

  const href = (over: Record<string, string | number>) => {
    const params = new URLSearchParams();
    const merged = { q, filter, department, page: 1, ...over };
    for (const [k, v] of Object.entries(merged)) {
      if (v && !(k === "filter" && v === "all") && !(k === "page" && v === 1)) params.set(k, String(v));
    }
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <>
      <PageTitle
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/admin/products/import">Bulk edit with Excel</ButtonLink>
            <ButtonLink href="/admin/products/new" variant="primary">Add product</ButtonLink>
          </div>
        }
      >
        Products
      </PageTitle>
      {deleted ? <div className="mb-4"><Notice tone="success">Deleted {deleted}.</Notice></div> : null}

      <form action="/admin/products" className="mb-4 grid gap-3 sm:grid-cols-[1fr_minmax(0,240px)_auto]">
        <input type="hidden" name="filter" value={filter === "all" ? "" : filter} />
        <label className="sr-only-label" htmlFor="q">Search products</label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          type="search"
          placeholder="Search by name"
          className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] outline-none focus:border-red"
        />
        <label className="sr-only-label" htmlFor="department">Department</label>
        <select
          id="department"
          name="department"
          defaultValue={department}
          className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-3 py-3 text-[16px] outline-none focus:border-red"
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.slug} value={d.slug}>{d.name}</option>
          ))}
        </select>
        <button type="submit" className="min-h-11 cursor-pointer rounded-full bg-ink px-5 text-[15px] font-bold text-white hover:bg-red">
          Search
        </button>
      </form>

      <nav aria-label="Show" className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(ADMIN_FILTERS) as AdminFilter[]).map((f) => (
          <Link
            key={f}
            href={href({ filter: f })}
            aria-current={f === filter ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-[14px] font-bold ${
              f === filter ? "border-ink bg-ink text-white" : "border-line-deep bg-white text-ink hover:border-ink"
            }`}
          >
            {ADMIN_FILTERS[f]}
          </Link>
        ))}
      </nav>

      <p className="mb-3 text-[14px] text-muted">
        {result.total.toLocaleString("en-AU")} {result.total === 1 ? "product" : "products"}
        {result.pageCount > 1 ? ` · page ${result.page} of ${result.pageCount}` : ""}
      </p>

      {result.rows.length === 0 ? (
        <Card><p className="text-[15px] text-body">No products match. Try a different search.</p></Card>
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {result.rows.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/products/${p.handle}`} className="flex items-center gap-4 px-4 py-3 hover:bg-sand/60 sm:px-5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
                    {p.imageUrl ? (
                      <Image src={p.imageUrl} alt="" fill sizes="56px" className="object-contain p-1" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[11px] font-bold text-muted">No photo</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-ink">
                      {p.title}
                      {p.size ? <span className="font-normal text-muted"> · {p.size}</span> : null}
                    </div>
                    <div className="text-[13.5px] text-muted">{p.brand.name}</div>
                  </div>
                  <div className="hidden text-right text-[14px] sm:block">
                    {p.cartonPriceCents ? <div>{formatCents(p.cartonPriceCents)} / carton</div> : null}
                    {p.unitPriceCents ? <div>{formatCents(p.unitPriceCents)} / unit</div> : null}
                    {!p.cartonPriceCents && !p.unitPriceCents ? <div className="text-muted">No price</div> : null}
                  </div>
                  {p.hidden ? (
                    <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[12px] font-bold text-white">Hidden</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {result.pageCount > 1 ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          {result.page > 1 ? <ButtonLink href={href({ page: result.page - 1 })}>← Previous</ButtonLink> : <span />}
          {result.page < result.pageCount ? <ButtonLink href={href({ page: result.page + 1 })}>Next →</ButtonLink> : null}
        </div>
      ) : null}
    </>
  );
}
