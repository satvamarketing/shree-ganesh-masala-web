import type { Metadata } from "next";
import { ButtonLink, Card, Notice, PageTitle } from "@/components/admin/ui";
import { formatWhen } from "@/lib/enquiry-kinds";
import { requireStaff } from "@/lib/staff";
import { listSubscribers } from "@/lib/subscriber-store";
import { RemoveSubscriber } from "./remove-button";

export const metadata: Metadata = { title: "Newsletter" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Newsletter subscribers (spec: Newsletter), newest first. */
export default async function NewsletterPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStaff();
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const removed = one(sp.removed);
  const result = await listSubscribers({ q, page: Number(one(sp.page)) || 1 });
  const href = (page: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/admin/newsletter?${qs}` : "/admin/newsletter";
  };

  return (
    <>
      <PageTitle
        action={
          // A file download, not a page: a plain link so the browser saves it.
          <a
            href="/api/admin/subscribers/export"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-red px-5 text-[15px] font-bold text-white hover:bg-red-dark"
          >
            Download as Excel
          </a>
        }
      >
        Newsletter
      </PageTitle>
      <p className="mb-4 max-w-[640px] text-[15px] text-body">
        Everyone who signed up on the website. Download the list to send a newsletter from your usual email
        tool. Remove anyone who asks to unsubscribe.
      </p>
      {removed ? (
        <div className="mb-4">
          <Notice tone="success">Removed {removed}.</Notice>
        </div>
      ) : null}

      <form action="/admin/newsletter" className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="sr-only-label" htmlFor="q">Search subscribers</label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          type="search"
          placeholder="Search by email"
          className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] outline-none focus:border-red"
        />
        <button type="submit" className="min-h-11 cursor-pointer rounded-full bg-ink px-5 text-[15px] font-bold text-white hover:bg-red">
          Search
        </button>
      </form>

      <p className="mb-3 text-[14px] text-muted">
        {result.total.toLocaleString("en-AU")} {result.total === 1 ? "subscriber" : "subscribers"}
        {result.pageCount > 1 ? ` · page ${result.page} of ${result.pageCount}` : ""}
      </p>

      {result.rows.length === 0 ? (
        <Card>
          <p className="text-[15px] text-body">
            {q ? "No subscriber matches that search." : "No subscribers yet. Sign-ups from the Departments page will appear here."}
          </p>
        </Card>
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {result.rows.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-5">
                <div className="min-w-0">
                  <div className="font-bold break-all text-ink">{s.email}</div>
                  <div className="text-[13.5px] text-muted">Joined {formatWhen(s.createdAt)}</div>
                </div>
                <RemoveSubscriber id={s.id} email={s.email} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {result.pageCount > 1 ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          {result.page > 1 ? <ButtonLink href={href(result.page - 1)}>← Newer</ButtonLink> : <span />}
          {result.page < result.pageCount ? <ButtonLink href={href(result.page + 1)}>Older →</ButtonLink> : null}
        </div>
      ) : null}
    </>
  );
}
