import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Card, PageTitle } from "@/components/admin/ui";
import { formatWhen, STATUS_STYLES, STATUSES, statusLabel, TYPES } from "@/lib/enquiry-kinds";
import { estimateSaved, listEnquiries } from "@/lib/enquiry-store";
import { formatCents } from "@/lib/prices";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Enquiries" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Every contact message and order list, newest first (spec: Enquiries). */
export default async function EnquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStaff();
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const status = STATUSES.find((s) => s.param === one(sp.status)) ?? null;
  const type = TYPES.find((t) => t.param === one(sp.type)) ?? null;
  const page = Number(one(sp.page)) || 1;

  const result = await listEnquiries({ q, status: status?.value ?? null, type: type?.value ?? null, page });

  const href = (over: Record<string, string | number>) => {
    const params = new URLSearchParams();
    const merged = { q, status: status?.param ?? "", type: type?.param ?? "", page: 1, ...over };
    for (const [k, v] of Object.entries(merged)) {
      if (v && !(k === "page" && v === 1)) params.set(k, String(v));
    }
    const qs = params.toString();
    return qs ? `/admin/enquiries?${qs}` : "/admin/enquiries";
  };

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-[14px] font-bold ${
      active ? "border-ink bg-ink text-white" : "border-line-deep bg-white text-ink hover:border-ink"
    }`;

  return (
    <>
      <PageTitle>Enquiries</PageTitle>

      <form action="/admin/enquiries" className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        {status ? <input type="hidden" name="status" value={status.param} /> : null}
        {type ? <input type="hidden" name="type" value={type.param} /> : null}
        <label className="sr-only-label" htmlFor="q">Search enquiries</label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          type="search"
          placeholder="Search by name, email, phone, product or number"
          className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] outline-none focus:border-red"
        />
        <button type="submit" className="min-h-11 cursor-pointer rounded-full bg-ink px-5 text-[15px] font-bold text-white hover:bg-red">
          Search
        </button>
      </form>

      <nav aria-label="Status" className="mb-2 flex flex-wrap gap-2">
        <Link href={href({ status: "" })} aria-current={!status ? "page" : undefined} className={chip(!status)}>
          Any status
        </Link>
        {STATUSES.map((s) => (
          <Link key={s.value} href={href({ status: s.param })} aria-current={status?.value === s.value ? "page" : undefined} className={chip(status?.value === s.value)}>
            {s.label}
          </Link>
        ))}
      </nav>
      <nav aria-label="Type" className="mb-4 flex flex-wrap gap-2">
        <Link href={href({ type: "" })} aria-current={!type ? "page" : undefined} className={chip(!type)}>
          Everything
        </Link>
        {TYPES.map((t) => (
          <Link key={t.value} href={href({ type: t.param })} aria-current={type?.value === t.value ? "page" : undefined} className={chip(type?.value === t.value)}>
            {t.label}
          </Link>
        ))}
      </nav>

      <p className="mb-3 text-[14px] text-muted">
        {result.total.toLocaleString("en-AU")} {result.total === 1 ? "enquiry" : "enquiries"}
        {result.pageCount > 1 ? ` · page ${result.page} of ${result.pageCount}` : ""}
      </p>

      {result.rows.length === 0 ? (
        <Card>
          <p className="text-[15px] text-body">
            {q || status || type
              ? "Nothing matches. Try a different search or filter."
              : "No enquiries yet. Messages from the contact form and order lists from the website will appear here."}
          </p>
        </Card>
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {result.rows.map((e) => {
              let summary = e.subject;
              if (e.type === "ORDER_LIST") {
                const estimate = estimateSaved(e.lines);
                summary =
                  `Order list · ${e.lines.length} ${e.lines.length === 1 ? "line" : "lines"}` +
                  (estimate.totalCents !== null ? ` · est. ${formatCents(estimate.totalCents)}` : "");
              }
              return (
                <li key={e.id}>
                  <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-sand/60 sm:px-5">
                    <div className="min-w-0 flex-1 basis-[240px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-bold text-muted">#{e.number}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${STATUS_STYLES[e.status]}`}>
                          {statusLabel(e.status)}
                        </span>
                        <span className="truncate font-bold text-ink">{e.name}</span>
                        {e.business ? <span className="truncate text-[14px] text-muted">{e.business}</span> : null}
                      </div>
                      <div className="mt-0.5 truncate text-[14px] text-body">{summary}</div>
                    </div>
                    <div className="shrink-0 text-[13.5px] text-muted">{formatWhen(e.createdAt)}</div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {result.pageCount > 1 ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          {result.page > 1 ? <ButtonLink href={href({ page: result.page - 1 })}>← Newer</ButtonLink> : <span />}
          {result.page < result.pageCount ? <ButtonLink href={href({ page: result.page + 1 })}>Older →</ButtonLink> : null}
        </div>
      ) : null}
    </>
  );
}
