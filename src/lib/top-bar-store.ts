import "server-only";
import { prisma } from "@/lib/db";
import type { TopBarMessageInput } from "@/lib/top-bar-input";

/** The site's own pages a message can link to, besides departments. */
const PAGES = [
  { href: "/", label: "Home page" },
  { href: "/range", label: "Our range (all products)" },
  { href: "/departments", label: "All departments" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

export type LinkOption = { href: string; label: string };

/** Every place a message can link to today, grouped for the admin's list. */
export async function topBarLinkOptions(): Promise<{ pages: LinkOption[]; departments: LinkOption[] }> {
  const departments = await prisma.department.findMany({ orderBy: { name: "asc" }, select: { slug: true, name: true } });
  return {
    pages: PAGES,
    departments: departments.map((d) => ({ href: `/range?department=${d.slug}`, label: d.name })),
  };
}

export async function listTopBarMessages() {
  return prisma.topBarMessage.findMany({ orderBy: { position: "asc" }, select: { id: true, label: true, href: true, icon: true } });
}

/** Replaces the whole bar, in order, in one transaction. */
export async function saveTopBarMessages(messages: TopBarMessageInput[]): Promise<void> {
  await prisma.$transaction([
    prisma.topBarMessage.deleteMany(),
    prisma.topBarMessage.createMany({ data: messages.map((m, position) => ({ ...m, position })) }),
  ]);
}
