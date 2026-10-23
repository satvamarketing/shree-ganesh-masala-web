import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatWhen, quantityText } from "@/lib/enquiry-kinds";
import { getEnquiry } from "@/lib/enquiry-store";
import { requireStaff } from "@/lib/staff";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Picking list" };

/**
 * An order list on paper, for picking in the warehouse (spec: Enquiries).
 * Outside the admin's panel so it prints without the navigation: the lines
 * in large type with a box to tick, and no prices.
 */
export default function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="flex-1" aria-busy="true" />}>
      <PickingList params={params} />
    </Suspense>
  );
}

async function PickingList({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const enquiry = await getEnquiry((await params).id);
  if (!enquiry || enquiry.type !== "ORDER_LIST") notFound();

  return (
    <div className="flex-1 bg-white">
      <div className="mx-auto max-w-[800px] px-6 py-8 print:max-w-none print:p-0">
        <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
          <Link href={`/admin/enquiries/${enquiry.id}`} className="text-[14px] font-bold text-red hover:text-red-dark">
            ← Back to the enquiry
          </Link>
          <PrintButton />
        </div>

        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-ink pb-3">
          <div>
            <h1 className="text-[26px] font-extrabold text-ink">Order list #{enquiry.number}</h1>
            <p className="text-[15px] text-ink">
              {enquiry.name}
              {enquiry.business ? `, ${enquiry.business}` : ""}
              {enquiry.suburb ? `, ${enquiry.suburb}` : ""}
            </p>
          </div>
          <div className="text-right text-[14px] text-ink">
            <div>{enquiry.phone}</div>
            <div>Received {formatWhen(enquiry.createdAt)}</div>
          </div>
        </header>

        <table className="w-full border-collapse text-[16px] text-ink">
          <thead>
            <tr className="border-b border-ink text-left text-[13px] uppercase">
              <th className="w-10 py-2 font-bold">
                <span className="sr-only-label">Picked</span>
              </th>
              <th className="py-2 pr-4 font-bold">Product</th>
              <th className="py-2 font-bold">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {enquiry.lines.map((line) => (
              <tr key={line.id} className="break-inside-avoid border-b border-line-deep align-top">
                <td className="py-3">
                  <span className="block h-6 w-6 border-2 border-ink" aria-hidden="true" />
                </td>
                <td className="py-3 pr-4 font-bold">
                  {line.title}
                  {line.size ? <span className="font-normal"> · {line.size}</span> : null}
                </td>
                <td className="py-3 whitespace-nowrap">{quantityText(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {enquiry.message ? (
          <div className="mt-6 break-inside-avoid">
            <h2 className="mb-1 text-[13px] font-bold uppercase">Notes</h2>
            <p className="text-[15px] whitespace-pre-wrap">{enquiry.message}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
