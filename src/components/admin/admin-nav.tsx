"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Tags,
  Mail,
  Menu,
  Package,
  Sparkles,
  Store,
  Type,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { images } from "@/data/images";
import { authClient } from "@/lib/auth-client";

/**
 * The admin's navigation: a slim red bar across the top (logo, the website,
 * sign out) and the sections in groups, as a sidebar on a laptop and behind
 * a Menu button on a phone. Ten sections no longer fit across one bar, and
 * groups let staff find "where do I change the phone number?" by meaning.
 * Sections appear as their milestones ship; nothing links to a page that
 * does not exist yet.
 */
type Section = { href: string; label: string; Icon: LucideIcon; also?: string[] };

const GROUPS: { heading: string | null; sections: Section[] }[] = [
  {
    heading: null,
    sections: [
      { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
      { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
    ],
  },
  {
    heading: "Catalogue",
    sections: [
      { href: "/admin/products", label: "Products", Icon: Package },
      { href: "/admin/specialities", label: "Specialities", Icon: Sparkles },
      { href: "/admin/departments", label: "Departments & brands", Icon: Tags, also: ["/admin/brands"] },
    ],
  },
  {
    heading: "Website",
    sections: [
      { href: "/admin/banners", label: "Banners & top bar", Icon: ImageIcon, also: ["/admin/top-bar"] },
      { href: "/admin/site-text", label: "Site text", Icon: Type },
      { href: "/admin/business", label: "Business details", Icon: Store },
    ],
  },
  {
    heading: "People",
    sections: [
      { href: "/admin/newsletter", label: "Newsletter", Icon: Mail },
      { href: "/admin/staff", label: "Staff", Icon: Users },
    ],
  },
];

function isActive(section: Section, pathname: string): boolean {
  if (section.href === "/admin") return pathname === "/admin";
  return [section.href, ...(section.also ?? [])].some((h) => pathname === h || pathname.startsWith(`${h}/`));
}

/** The grouped list, shared by the sidebar and the phone menu. */
function SectionList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="grid gap-5">
      {GROUPS.map((group, i) => (
        <div key={group.heading ?? i}>
          {group.heading ? (
            <div className="mb-1.5 px-3 text-[11.5px] font-extrabold tracking-[1.6px] text-faint uppercase">
              {group.heading}
            </div>
          ) : null}
          <ul className="grid gap-0.5">
            {group.sections.map((s) => {
              const active = isActive(s, pathname);
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-bold transition-colors ${
                      active ? "bg-red text-white" : "text-ink hover:bg-sand"
                    }`}
                  >
                    <s.Icon size={18} aria-hidden="true" className={active ? "text-white" : "text-muted"} />
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The sidebar, from laptop width up; it stays put while the page scrolls. */
export function AdminSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-line bg-white lg:block">
      <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto px-3 py-5">
        <SectionList />
      </div>
    </aside>
  );
}

/** The red bar across the top, with the phone menu. */
export function AdminNav({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const current = GROUPS.flatMap((g) => g.sections).find((s) => isActive(s, pathname));

  // Escape closes the phone menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function signOut() {
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-red text-white">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-menu"
          className="-ml-1.5 flex h-10 cursor-pointer items-center gap-2 rounded-full px-2.5 text-[14px] font-bold hover:bg-white/15 lg:hidden"
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span>{open ? "Close" : "Menu"}</span>
        </button>
        <Link href="/admin" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-3">
          <Image src={images.logo.src} alt="Shree Ganesh admin" width={80} height={32} className="h-8 w-auto" />
          <span className="hidden text-[12.5px] font-extrabold tracking-[1.6px] uppercase sm:inline" aria-hidden="true">
            Admin
          </span>
        </Link>
        {/* On a phone the list is folded away, so the bar names the section you are in. */}
        {current ? (
          <span className="hidden min-w-0 truncate border-l border-white/30 pl-3 text-[14px] font-bold text-white/90 sm:inline lg:hidden">
            {current.label}
          </span>
        ) : null}

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/"
            target="_blank"
            className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-[14px] font-bold text-white/90 hover:bg-white/15 hover:text-white sm:flex"
          >
            View site <ExternalLink size={15} aria-hidden="true" />
          </Link>
          <span className="hidden max-w-[180px] truncate px-1 text-[14px] text-white/80 xl:inline">{userName}</span>
          <button
            type="button"
            onClick={signOut}
            title={`Signed in as ${userName}`}
            className="h-10 cursor-pointer rounded-full border border-white/50 px-4 text-[14px] font-bold hover:bg-white hover:text-red"
          >
            Sign out
          </button>
        </div>
      </div>

      {open ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-x-0 top-14 bottom-0 cursor-default bg-ink/40 lg:hidden"
        />
      ) : null}
      {open ? (
        <div id="admin-menu" className="absolute inset-x-0 top-14 border-b border-line bg-white text-ink shadow-card lg:hidden">
          <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-3 py-4">
            <SectionList onNavigate={() => setOpen(false)} />
            <Link
              href="/"
              target="_blank"
              className="mt-4 flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-bold text-red hover:bg-sand sm:hidden"
            >
              <ExternalLink size={18} aria-hidden="true" /> View site
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
