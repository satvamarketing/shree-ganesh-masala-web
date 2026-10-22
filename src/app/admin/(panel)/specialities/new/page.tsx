import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { getDepartmentOptions } from "@/lib/speciality-store";
import { requireStaff } from "@/lib/staff";
import { SpecialityForm } from "../speciality-form";

export const metadata: Metadata = { title: "Add a speciality row" };

export default async function NewSpecialityPage() {
  await requireStaff();
  const departments = await getDepartmentOptions();
  return (
    <>
      <Link href="/admin/specialities" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All rows
      </Link>
      <PageTitle>Add a row</PageTitle>
      <SpecialityForm id={null} departments={departments} initial={{ title: "", blurb: "", departmentId: null, products: [] }} />
    </>
  );
}
