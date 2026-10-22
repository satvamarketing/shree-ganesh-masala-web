import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice, PageTitle } from "@/components/admin/ui";
import { getDepartmentOptions, getSpecialityRow } from "@/lib/speciality-store";
import { requireStaff } from "@/lib/staff";
import { SpecialityForm } from "../speciality-form";

export const metadata: Metadata = { title: "Edit speciality row" };

export default async function EditSpecialityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [row, departments] = await Promise.all([getSpecialityRow(id), getDepartmentOptions()]);
  if (!row) notFound();
  return (
    <>
      <Link href="/admin/specialities" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All rows
      </Link>
      <PageTitle
        action={
          <Link href="/" target="_blank" className="text-[14.5px] font-bold text-red hover:text-red-dark">
            View the home page ↗
          </Link>
        }
      >
        {row.title}
      </PageTitle>
      {sp.created ? <div className="mb-5"><Notice tone="success">Added. It is on the home page now.</Notice></div> : null}
      <SpecialityForm id={row.id} departments={departments} initial={row} />
    </>
  );
}
