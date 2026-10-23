import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Card, PageTitle } from "@/components/admin/ui";
import { formatWhen, quantityText } from "@/lib/enquiry-kinds";
import { estimateSaved, getEnquiry } from "@/lib/enquiry-store";
import { formatCents } from "@/lib/prices";
import { requireStaff } from "@/lib/staff";
import { StatusButtons } from "../status-buttons";

export const metadata: Metadata = { title: "Enquiry" };

/** One label and value; left out when there is no value. */
function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="contents">
      <dt className="text-[14px] font-bold text-muted">{label}</dt>
      <dd className="mb-1.5 text-[15.5px] text-ink sm:mb-0">{children}</dd>
    </div>
  );
}

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const enquiry = await getEnquiry((await params).id);
  if (!enquiry) notFound();
  const order = enquiry.type === "ORDER_LIST";
  const estimate = order ? estimateSaved(enquiry.lines) : null;
  const reply = `mailto:${enquiry.email}?subject=${encodeURIComponent(
    order ? `Your order list #${enquiry.number}` : `Re: ${enquiry.subject}`,
  )}`;

  return (
    <>
      <div className="mb-3">
        <Link href="/admin/enquiries" className="text-[14px] font-bold text-red hover:text-red-dark">
          ← All enquiries
        </Link>
      </div>
      <PageTitle
        action={
          order ? (
            <ButtonLink href={`/admin/print/enquiries/${enquiry.id}`}>Print picking list</ButtonLink>
          ) : undefined
        }
      >
        #{enquiry.number} · {order ? "Order list" : "Message"}
      </PageTitle>

      <div className="grid gap-4">
        <Card>
          <h2 className="mb-3 text-[14px] font-bold text-ink">Status</h2>
          <StatusButtons id={enquiry.id} initial={enquiry.status} />
        </Card>

        <Card>
          <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-[120px_1fr]">
            <Detail label="Name">{enquiry.name}</Detail>
            <Detail label="Business">{enquiry.business}</Detail>
            <Detail label="Suburb">{enquiry.suburb}</Detail>
            <Detail label="Phone">
              {enquiry.phone ? (
                <a href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`} className="font-bold text-red hover:text-red-dark">
                  {enquiry.phone}
                </a>
              ) : null}
            </Detail>
            <Detail label="Email">
              <a href={reply} className="font-bold break-all text-red hover:text-red-dark">
                {enquiry.email}
              </a>
            </Detail>
            <Detail label="Received">{formatWhen(enquiry.createdAt)}</Detail>
          </dl>
        </Card>

        {order ? null : (
          <Card>
            <h2 className="mb-1 text-[14px] font-bold text-muted">Subject</h2>
            <p className="mb-4 text-[16px] font-bold text-ink">{enquiry.subject}</p>
            <h2 className="mb-1 text-[14px] font-bold text-muted">Message</h2>
            <p className="text-[15.5px] leading-[1.65] whitespace-pre-wrap text-body">{enquiry.message}</p>
          </Card>
        )}

        {estimate ? (
          <Card className="p-0 sm:p-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
              <h2 className="text-[16px] font-bold text-ink">
                {enquiry.lines.length} {enquiry.lines.length === 1 ? "line" : "lines"}
              </h2>
              <p className="text-[13.5px] text-muted">Names and prices as they were when sent.</p>
            </div>
            <ul className="mt-3 divide-y divide-line border-t border-line">
              {estimate.lines.map((line) => (
                <li key={line.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
                  <div className="min-w-0 flex-1 basis-[220px]">
                    <div className="font-bold text-ink">
                      {line.productId ? (
                        <Link href={`/admin/products/${line.handle}`} className="hover:text-red">
                          {line.title}
                        </Link>
                      ) : (
                        line.title
                      )}
                      {line.size ? <span className="font-normal text-muted"> · {line.size}</span> : null}
                    </div>
                    <div className="text-[14px] text-body">
                      {quantityText(line)}
                      {line.eachCents !== null ? ` · ${formatCents(line.eachCents)} each` : ""}
                    </div>
                  </div>
                  <div className={`shrink-0 text-[15px] ${line.totalCents === null ? "text-muted" : "font-bold text-ink"}`}>
                    {line.totalCents === null ? "Price on request" : formatCents(line.totalCents)}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line bg-sand/50 px-4 py-4 sm:px-6">
              <span className="text-[14.5px] text-body">
                Estimated total
                {estimate.onRequest > 0 ? ` (${estimate.onRequest} on request)` : ""}
              </span>
              <span className="font-serif text-[24px] text-ink">
                {estimate.totalCents === null ? "On request" : formatCents(estimate.totalCents)}
              </span>
            </div>
            {enquiry.message ? (
              <div className="border-t border-line px-4 py-4 sm:px-6">
                <h2 className="mb-1 text-[14px] font-bold text-muted">Notes</h2>
                <p className="text-[15.5px] leading-[1.65] whitespace-pre-wrap text-body">{enquiry.message}</p>
              </div>
            ) : null}
          </Card>
        ) : null}
      </div>
    </>
  );
}
