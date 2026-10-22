import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type StaffSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

/** The signed-in staff member, or null. */
export async function getStaffSession(): Promise<StaffSession | null> {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * The guard every admin page AND every admin Server Action calls first
 * (spec: Authentication). The admin layout's check alone is not trusted:
 * Server Actions are reachable by POST without going through a layout.
 */
export async function requireStaff(): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  return session;
}

export {
  addStaff,
  listStaff,
  removeStaff,
  RESET_PASSWORD_PATH,
  StaffError,
} from "@/lib/staff-store";
