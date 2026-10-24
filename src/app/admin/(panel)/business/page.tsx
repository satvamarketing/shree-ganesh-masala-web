import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/staff";
import { BusinessForm } from "./business-form";

export const metadata: Metadata = { title: "Business details" };

/** Phone, email, address, hours and GST note, used everywhere on the site. */
export default async function BusinessPage() {
  await requireStaff();
  const row = await prisma.businessDetails.findUniqueOrThrow({
    where: { id: 1 },
    omit: { id: true, updatedAt: true },
  });
  return (
    <>
      <PageTitle>Business details</PageTitle>
      <p className="mb-5 max-w-[640px] text-[15px] text-body">
        These appear in the header menu, the footer, the Contact page, the contact band on the home and About
        pages, Google&apos;s listing and the emails the website sends. Change them here and every page updates.
      </p>
      <BusinessForm initial={row} />
    </>
  );
}
