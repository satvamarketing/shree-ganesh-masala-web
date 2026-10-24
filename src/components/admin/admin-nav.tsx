"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { images } from "@/data/images";
import { authClient } from "@/lib/auth-client";

/**
 * Admin top bar. Sections appear here as their milestones ship; nothing links
 * to a page that does not exist yet. Related pages share one entry (with tabs
 * on the pages themselves) so the bar stays short enough for a phone.
 */
const SECTIONS: { href: string; label: string; also?: string[] }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/specialities", label: "Specialities" },
  { href: "/admin/departments", label: "Departments & brands", also: ["/admin/brands"] },
  { href: "/admin/banners", label: "Banners & top bar", also: ["/admin/top-bar"] },
  { href: "/admin/site-text", label: "Site text" },
  { href: "/admin/business", label: "Business details" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/staff", label: "Staff" },
];

export function AdminNav({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="bg-red text-white">
      <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src={images.logo.src} alt="" width={90} height={36} className="h-9 w-auto" />
          <span className="text-[13px] font-extrabold tracking-[1.6px] uppercase">Admin</span>
        </Link>
        {/* Wraps rather than scrolls on a phone, so every section stays in sight. */}
        <nav aria-label="Admin sections" className="order-3 -mx-1 flex w-full flex-wrap gap-1 sm:order-none sm:w-auto">
          {SECTIONS.map((s) => {
            const active =
              s.href === "/admin"
                ? pathname === "/admin"
                : [s.href, ...(s.also ?? [])].some((h) => pathname.startsWith(h));
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-[14px] font-bold whitespace-nowrap transition-colors ${
                  active ? "bg-white text-red" : "text-white/90 hover:bg-white/15"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-[14px]">
          {/* The name is on the dashboard ("Hello, …"); here it would push the header onto two lines. */}
          <button
            type="button"
            onClick={signOut}
            title={`Signed in as ${userName}`}
            className="min-h-10 cursor-pointer rounded-full border border-white/50 px-4 font-bold hover:bg-white hover:text-red"
          >
            Sign out
          </button>
          <Link href="/" className="hidden font-bold text-white/85 hover:text-white sm:inline">
            View site ↗
          </Link>
        </div>
      </div>
    </header>
  );
}
