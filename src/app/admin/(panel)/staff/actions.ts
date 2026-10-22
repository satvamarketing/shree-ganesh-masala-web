"use server";

import { revalidatePath } from "next/cache";
import { addStaff, removeStaff, requireStaff, StaffError } from "@/lib/staff";

export type StaffActionState = { error?: string; message?: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function addStaffAction(_prev: StaffActionState, form: FormData): Promise<StaffActionState> {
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
  return { message: `Added ${name}. They have been emailed a link to set their password.` };
}

export async function removeStaffAction(_prev: StaffActionState, form: FormData): Promise<StaffActionState> {
  const session = await requireStaff();
  try {
    await removeStaff(String(form.get("userId")), session.user.id);
  } catch (error) {
    if (error instanceof StaffError) return { error: error.message };
    throw error;
  }
  revalidatePath("/admin/staff");
  return { message: "Removed. They have been signed out everywhere." };
}
