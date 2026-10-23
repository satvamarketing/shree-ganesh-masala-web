"use server";

import { STATUSES, type EnquiryStatus } from "@/lib/enquiry-kinds";
import { setEnquiryStatus } from "@/lib/enquiry-store";
import { requireStaff } from "@/lib/staff";

export async function setEnquiryStatusAction(id: string, status: EnquiryStatus): Promise<{ error?: string }> {
  await requireStaff();
  if (!STATUSES.some((s) => s.value === status)) return { error: "That is not a status." };
  await setEnquiryStatus(id, status);
  return {};
}
