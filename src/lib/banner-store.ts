import "server-only";
import type { BannerInput } from "@/lib/banner-input";
import { prisma } from "@/lib/db";

export async function listBanners() {
  return prisma.banner.findMany({ orderBy: { position: "asc" }, select: { id: true, imageUrl: true, alt: true, href: true } });
}

/** Replaces the whole slider, in order, in one transaction. */
export async function saveBanners(banners: BannerInput[]): Promise<void> {
  await prisma.$transaction([
    prisma.banner.deleteMany(),
    prisma.banner.createMany({ data: banners.map((b, position) => ({ ...b, position })) }),
  ]);
}
