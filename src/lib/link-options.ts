import "server-only";
import { prisma } from "@/lib/db";

/** The site's own pages a top-bar message or banner can link to, besides departments. */
const PAGES = [
  { href: "/", label: "Home page" },
  { href: "/range", label: "Our range (all products)" },
  { href: "/departments", label: "All departments" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

export type LinkOption = { href: string; label: string };
export type LinkOptions = { pages: LinkOption[]; departments: LinkOption[] };

/** Every place staff can link to today, grouped for the admin's lists. */
export async function siteLinkOptions(): Promise<LinkOptions> {
  const departments = await prisma.department.findMany({ orderBy: { name: "asc" }, select: { slug: true, name: true } });
  return {
    pages: PAGES,
    departments: departments.map((d) => ({ href: `/range?department=${d.slug}`, label: d.name })),
  };
}

/** The links a save may use: anything else is a page that no longer exists. */
export async function allowedHrefs(): Promise<Set<string>> {
  const { pages, departments } = await siteLinkOptions();
  return new Set([...pages, ...departments].map((o) => o.href));
}
