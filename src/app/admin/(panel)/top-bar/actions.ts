"use server";

import { revalidatePath, updateTag } from "next/cache";
import { SITE_TAG } from "@/lib/site-data";
import { readTopBarMessages, type TopBarMessageInput } from "@/lib/top-bar-input";
import { saveTopBarMessages, topBarLinkOptions } from "@/lib/top-bar-store";
import { requireStaff } from "@/lib/staff";

/** Saves the whole bar as shown in the editor; errors are keyed "<row>.<field>". */
export async function saveTopBarAction(messages: TopBarMessageInput[]): Promise<{ errors?: Record<string, string> }> {
  await requireStaff();
  const { pages, departments } = await topBarLinkOptions();
  const allowed = new Set([...pages, ...departments].map((o) => o.href));
  const read = readTopBarMessages(messages, allowed);
  if (!read.ok) return { errors: read.errors };
  await saveTopBarMessages(read.messages);
  updateTag(SITE_TAG);
  revalidatePath("/admin/top-bar");
  return {};
}
