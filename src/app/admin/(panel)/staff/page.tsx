import type { Metadata } from "next";
import { Card, Notice, PageTitle } from "@/components/admin/ui";
import { listStaff, requireStaff } from "@/lib/staff";
import { AddStaffForm, RemoveStaffButton } from "./staff-forms";

export const metadata: Metadata = { title: "Staff" };

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireStaff();
  const [staff, sp] = await Promise.all([listStaff(), searchParams]);

  return (
    <>
      <PageTitle>Staff</PageTitle>
      <p className="mb-5 max-w-[60ch] text-[15px] text-body">
        Everyone here can change the whole website. Remove people who no longer work with you.
      </p>
      {typeof sp.added === "string" ? (
        <div className="mb-5">
          <Notice tone="success">Added {sp.added}. They have been emailed a link to set their password.</Notice>
        </div>
      ) : null}
      {typeof sp.removed === "string" ? (
        <div className="mb-5">
          <Notice tone="success">Removed {sp.removed}. They have been signed out everywhere.</Notice>
        </div>
      ) : null}
      <Card className="mb-6 p-0 sm:p-0">
        <ul className="divide-y divide-line">
          {staff.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <div className="font-bold text-ink">
                  {s.name}
                  {s.id === session.user.id ? <span className="ml-2 text-[13px] font-normal text-muted">(you)</span> : null}
                </div>
                <div className="text-[14px] break-all text-muted">{s.email}</div>
              </div>
              {s.id === session.user.id ? null : <RemoveStaffButton userId={s.id} name={s.name} />}
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="mb-4 text-[18px] font-bold text-ink">Add someone</h2>
        <AddStaffForm />
      </Card>
    </>
  );
}
