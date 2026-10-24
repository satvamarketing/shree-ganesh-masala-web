import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Card, Notice, PageTitle, SectionTabs } from "@/components/admin/ui";
import { listDepartments } from "@/lib/department-store";
import { requireStaff } from "@/lib/staff";
import { AddDepartment } from "./department-forms";

/** Departments and brands share one entry in the admin bar. */
const TABS = [
  { href: "/admin/departments", label: "Departments" },
  { href: "/admin/brands", label: "Brands" },
];

export const metadata: Metadata = { title: "Departments" };

export default async function DepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [departments, sp] = await Promise.all([listDepartments(), searchParams]);
  return (
    <>
      <SectionTabs tabs={TABS} current="/admin/departments" />
      <PageTitle>Departments</PageTitle>
      <p className="mb-5 max-w-[640px] text-[15px] text-body">
        A department shows on the website once it has a product visitors can see. Put products in a department from
        each product&rsquo;s page.
      </p>
      {typeof sp.deleted === "string" ? (
        <div className="mb-5"><Notice tone="success">Deleted the department &ldquo;{sp.deleted}&rdquo;.</Notice></div>
      ) : null}
      <AddDepartment />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {departments.map((d) => (
          <li key={d.id}>
            <Link href={`/admin/departments/${d.id}`} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-red">
              <Card className="flex items-center gap-4 !p-3 transition-colors hover:border-ink">
                <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                  {d.imageUrl ? <Image src={d.imageUrl} alt="" fill sizes="80px" className="object-cover" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-bold text-ink">{d.name}</span>
                  <span className="block text-[14px] text-muted">
                    {d.visibleProducts > 0
                      ? `${d.visibleProducts} ${d.visibleProducts === 1 ? "product" : "products"}`
                      : "Not on the website yet: no products"}
                    {d.products > d.visibleProducts ? ` · ${d.products - d.visibleProducts} hidden` : ""}
                    {d.imageUrl ? "" : " · no cover photo"}
                  </span>
                </span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
