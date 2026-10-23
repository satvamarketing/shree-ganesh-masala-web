import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { countNewEnquiries } from "@/lib/enquiry-store";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Dashboard" };

/** The admin home: new enquiries, and what is missing from the catalogue. */
export default async function DashboardPage() {
  const session = await requireStaff();
  const [newEnquiries, products, noPhoto, noPrice, hidden] = await Promise.all([
    countNewEnquiries(),
    prisma.product.count(),
    prisma.product.count({ where: { imageUrl: null } }),
    prisma.product.count({ where: { unitPriceCents: null, cartonPriceCents: null } }),
    prisma.product.count({ where: { hidden: true } }),
  ]);

  const stats = [
    { label: "Products", value: products },
    { label: "Without a photo", value: noPhoto },
    { label: "Without a price", value: noPrice },
    { label: "Hidden from the site", value: hidden },
  ];

  return (
    <>
      <PageTitle>Hello, {session.user.name.split(" ")[0]}</PageTitle>
      <Link
        href="/admin/enquiries?status=new"
        className={`mb-6 flex items-center justify-between gap-4 rounded-2xl border px-5 py-4 sm:px-6 ${
          newEnquiries > 0 ? "border-red bg-red text-white hover:bg-red-dark" : "border-line bg-white text-ink hover:border-ink"
        }`}
      >
        <span className="text-[16px] font-bold">
          {newEnquiries === 0
            ? "No new enquiries"
            : `${newEnquiries} new ${newEnquiries === 1 ? "enquiry" : "enquiries"} to answer`}
        </span>
        <span className="text-[14px] font-bold">Open inbox →</span>
      </Link>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className="font-serif text-[34px] leading-none text-red">{s.value.toLocaleString("en-AU")}</div>
            <div className="mt-2 text-[14px] text-muted">{s.label}</div>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <p className="text-[15px] text-body">
          Start with{" "}
          <Link href="/admin/products?filter=no-price" className="font-bold text-red hover:text-red-dark">products without a price</Link>{" "}
          or{" "}
          <Link href="/admin/products?filter=no-photo" className="font-bold text-red hover:text-red-dark">products without a photo</Link>.
        </p>
      </Card>
    </>
  );
}
