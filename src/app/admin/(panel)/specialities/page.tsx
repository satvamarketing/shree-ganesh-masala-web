import type { Metadata } from "next";
import { ButtonLink, Notice, PageTitle } from "@/components/admin/ui";
import { listSpecialityRows } from "@/lib/speciality-store";
import { requireStaff } from "@/lib/staff";
import { RowList } from "./row-list";

export const metadata: Metadata = { title: "Home page specialities" };

export default async function SpecialitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [rows, sp] = await Promise.all([listSpecialityRows(), searchParams]);
  return (
    <>
      <PageTitle action={<ButtonLink href="/admin/specialities/new" variant="primary">Add a row</ButtonLink>}>
        Home page specialities
      </PageTitle>
      <p className="mb-5 max-w-[640px] text-[15px] text-body">
        The rows under &ldquo;Our Specialities&rdquo; on the home page, top to bottom. A row with no products shows
        &ldquo;Coming soon&rdquo; with an Enquire button.
      </p>
      {typeof sp.deleted === "string" ? (
        <div className="mb-5"><Notice tone="success">Removed &ldquo;{sp.deleted}&rdquo; from the home page.</Notice></div>
      ) : null}
      {rows.length === 0 ? (
        <Notice tone="info">There are no rows, so the home page skips the section. Add one to bring it back.</Notice>
      ) : (
        <RowList rows={rows} />
      )}
    </>
  );
}
