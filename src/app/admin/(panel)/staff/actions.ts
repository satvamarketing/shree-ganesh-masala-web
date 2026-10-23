"use server";

import { revalidatePath } from "next/cache";
import { addStaff, removeStaff, requireStaff, StaffError } from "@/lib/staff";


const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Adds a staff member and emails them a set-password link. */
export async function addStaffAction(form: FormData): Promise<{ error?: string }> {
  await requireStaff();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  if (!name) return { error: "Enter their name." };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  try {
    await addStaff({ name, email });
  } catch (error) {
    if (error instanceof StaffError) return { error: error.message };
    throw error;
  }
  revalidatePath("/admin/staff");
  return {};
}

export async function removeStaffAction(userId: string): Promise<{ error?: string }> {
  const session = await requireStaff();
  try {
    await removeStaff(userId, session.user.id);
  } catch (error) {
    if (error instanceof StaffError) return { error: error.message };
    throw error;
  }
  revalidatePath("/admin/staff");
  return {};
}
