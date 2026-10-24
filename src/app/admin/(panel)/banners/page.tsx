import type { Metadata } from "next";
import { PageTitle, SectionTabs } from "@/components/admin/ui";
import { listBanners } from "@/lib/banner-store";
import { siteLinkOptions } from "@/lib/link-options";
import { requireStaff } from "@/lib/staff";
import { BANNER_TABS } from "./tabs";
import { BannerEditor } from "./banner-editor";

export const metadata: Metadata = { title: "Banners" };

export default async function BannersPage() {
  await requireStaff();
  const [banners, links] = await Promise.all([listBanners(), siteLinkOptions()]);
  return (
    <>
      <SectionTabs tabs={BANNER_TABS} current="/admin/banners" />
      <PageTitle>Banners</PageTitle>
      <p className="mb-5 max-w-[640px] text-[15px] text-body">
        The pictures that slide across the top of the home page, one every 5 seconds. Pictures are cropped to a
        wide strip (about 3 times as wide as tall), so keep any lettering near the middle.
      </p>
      <BannerEditor initial={banners} links={links} />
    </>
  );
}
