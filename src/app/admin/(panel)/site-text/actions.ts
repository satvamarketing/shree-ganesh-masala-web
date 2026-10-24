"use server";

import { updateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { SITE_TAG } from "@/lib/site-data";
import { readSiteTextChanges } from "@/lib/site-text";
import { requireStaff } from "@/lib/staff";

/**
 * Saves the texts staff changed, keyed by ID. A text put back to its
 * original is deleted rather than stored, so the original shows again.
 */
export async function saveSiteTextAction(changes: Record<string, string>): Promise<{ errors?: Record<string, string> }> {
  await requireStaff();
  const read = readSiteTextChanges(changes);
  if (!read.ok) return { errors: read.errors };
  await prisma.$transaction([
    ...read.save.map(({ id, text }) =>
      prisma.siteText.upsert({ where: { id }, create: { id, text }, update: { text } }),
    ),
    prisma.siteText.deleteMany({ where: { id: { in: read.reset } } }),
  ]);
  updateTag(SITE_TAG);
  return {};
}
