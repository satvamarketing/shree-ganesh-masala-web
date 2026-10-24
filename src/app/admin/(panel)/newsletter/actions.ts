"use server";

import { removeSubscriber } from "@/lib/subscriber-store";
import { requireStaff } from "@/lib/staff";

export async function removeSubscriberAction(id: string): Promise<{ removed: string | null }> {
  await requireStaff();
  return { removed: await removeSubscriber(id) };
}
