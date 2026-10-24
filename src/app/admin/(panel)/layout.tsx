import { Suspense } from "react";
import { AdminNav, AdminSidebar } from "@/components/admin/admin-nav";
import { requireStaff } from "@/lib/staff";

/**
 * The signed-in admin. The session is request data, so the guarded part sits
 * inside Suspense (cache components); everything here is per-request anyway.
 * Pages and Server Actions call requireStaff() again themselves.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex-1" aria-busy="true" />}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  return (
    <>
      <AdminNav userName={session.user.name} />
      <div className="flex flex-1">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 xl:px-10">
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </>
  );
}
