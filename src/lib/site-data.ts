import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { type Business, toBusiness } from "@/lib/business";
import { PUBLIC_CACHE_LIFE } from "@/lib/catalog-data";
import { prisma } from "@/lib/db";
import { resolveSiteText, type SiteText } from "@/lib/site-text";

/**
 * The public site's reads of site-wide settings (spec: Freshness): the top
 * bar, business details, banners and site text. Cached under
 * SITE_TAG, which admin saves update, with the same once-a-day backstop as
 * the catalogue (see cached() in catalog-data.ts for why).
 */
export const SITE_TAG = "site";

function cached() {
  cacheLife(PUBLIC_CACHE_LIFE);
  cacheTag(SITE_TAG);
}

export type TopBarMessage = { id: string; label: string; href: string; icon: string };

export async function getTopBarMessages(): Promise<TopBarMessage[]> {
  "use cache";
  cached();
  return prisma.topBarMessage.findMany({
    orderBy: { position: "asc" },
    select: { id: true, label: true, href: true, icon: true },
  });
}

/** The shop's details; the row is created by the migration that added it. */
export async function getBusiness(): Promise<Business> {
  "use cache";
  cached();
  return toBusiness(await prisma.businessDetails.findUniqueOrThrow({ where: { id: 1 } }));
}

export type Banner = { id: string; imageUrl: string; alt: string; href: string };

/** The home page's banner slides, in order. */
export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cached();
  return prisma.banner.findMany({ orderBy: { position: "asc" }, select: { id: true, imageUrl: true, alt: true, href: true } });
}

/** Every editable heading and paragraph, as the site shows it today. */
export async function getSiteText(): Promise<SiteText> {
  "use cache";
  cached();
  const rows = await prisma.siteText.findMany({ select: { id: true, text: true } });
  return resolveSiteText(new Map(rows.map((r) => [r.id, r.text])));
}
