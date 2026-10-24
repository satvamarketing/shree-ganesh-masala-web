"use server";

import { updateTag } from "next/cache";
import { type BusinessErrors, readBusinessForm } from "@/lib/business-input";
import { prisma } from "@/lib/db";
import { SITE_TAG } from "@/lib/site-data";
import { requireStaff } from "@/lib/staff";

/** Saves the shop's details; every page that shows them updates within seconds. */
export async function saveBusinessAction(form: FormData): Promise<{ errors?: BusinessErrors }> {
  await requireStaff();
  const read = readBusinessForm(form);
  if ("errors" in read) return { errors: read.errors };
  await prisma.businessDetails.update({ where: { id: 1 }, data: read.values });
  updateTag(SITE_TAG);
  return {};
}
