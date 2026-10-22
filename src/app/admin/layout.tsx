import type { Metadata } from "next";

/**
 * Everything under /admin: kept out of search engines (robots.txt disallows
 * it too) and out of the public site's header and footer.
 */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Shree Ganesh" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-sand">{children}</div>;
}
