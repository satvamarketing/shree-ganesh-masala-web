import type { Metadata } from "next";
import { Archivo, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import { SITE_URL } from "@/lib/seo";
import { getSiteText } from "@/lib/site-data";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

// v7 sets headings in DM Serif Display and uses the italic for its pull-lines,
// so both styles are loaded.
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  // The search description is site text, edited in the admin.
  const { G1: description } = await getSiteText();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${site.name} · Herbs & Spices, Flours, Snacks & Sweets Since 1969`,
      template: `%s · ${site.name}`,
    },
    description,
    applicationName: site.name,
    category: "food",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_AU",
      url: SITE_URL,
      title: `${site.name} · Herbs & Spices, Flours, Snacks & Sweets Since 1969`,
      description,
    },
    twitter: { card: "summary_large_image" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-AU"
      className={`${archivo.variable} ${dmSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
