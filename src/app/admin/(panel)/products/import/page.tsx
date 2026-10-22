import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireStaff } from "@/lib/staff";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Bulk edit with Excel" };

export default async function ImportPage() {
  await requireStaff();
  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All products
      </Link>
      <PageTitle>Bulk edit with Excel</PageTitle>
      <Card className="mb-5">
        <ol className="grid list-decimal gap-2 pl-5 text-[15px] text-body">
          <li>
            <a href="/api/admin/products/export" className="font-bold text-red hover:text-red-dark">
              Download every product as an Excel file
            </a>
            .
          </li>
          <li>Change what you need: prices, names, pack sizes, departments, Hidden (Yes/No). Leave the shaded Handle column alone.</li>
          <li>Upload it below. You will see every change before anything is saved.</li>
        </ol>
      </Card>
      <ImportForm />
    </>
  );
}
