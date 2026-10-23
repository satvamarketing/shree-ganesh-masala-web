import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoField } from "@/components/admin/photo-field";
import { Card, Notice, PageTitle } from "@/components/admin/ui";
import { getDepartment } from "@/lib/department-store";
import { requireStaff } from "@/lib/staff";
import { departmentPhotoTargetAction, setDepartmentPhotoAction } from "../actions";
import { DeleteDepartment, RenameDepartment } from "../department-forms";

export const metadata: Metadata = { title: "Edit department" };

export default async function EditDepartmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const department = await getDepartment(id);
  if (!department) notFound();
  return (
    <>
      <Link href="/admin/departments" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All departments
      </Link>
      <PageTitle
        action={
          <Link href={`/admin/products?department=${department.slug}`} className="text-[14.5px] font-bold text-red hover:text-red-dark">
            See its {department.products} {department.products === 1 ? "product" : "products"} →
          </Link>
        }
      >
        {department.name}
      </PageTitle>
      {sp.created ? (
        <div className="mb-5">
          <Notice tone="success">
            Added. Give it a cover photo, then put products in it; it shows on the website once it has one.
          </Notice>
        </div>
      ) : null}
      <RenameDepartment id={department.id} initial={department.name} />
      <PhotoField
        heading="Cover photo"
        imageUrl={department.imageUrl}
        alt={department.name}
        getTarget={departmentPhotoTargetAction}
        save={setDepartmentPhotoAction.bind(null, department.id)}
        emptyText="No cover photo yet"
        removedText="Cover photo removed. The website shows a plain panel instead."
      />
      <Card className="grid gap-3 text-[14.5px] text-body">
        <p>
          Its address on the website is <code className="rounded bg-sand px-1.5 py-0.5 text-ink">/range?department={department.slug}</code>.
          It stays the same when you rename the department, so links keep working.
        </p>
        {department.products === 0 ? (
          <div>
            <DeleteDepartment id={department.id} name={department.name} />
            {department.specialities > 0 ? (
              <p className="mt-2 text-[13.5px] text-muted">
                A home page speciality row links to it; that row will lose its &ldquo;View all&rdquo; link.
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-muted">To delete this department, first move its products to another one.</p>
        )}
      </Card>
    </>
  );
}
