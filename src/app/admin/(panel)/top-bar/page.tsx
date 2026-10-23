import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/ui";
import { requireStaff } from "@/lib/staff";
import { listTopBarMessages, topBarLinkOptions } from "@/lib/top-bar-store";
import { TopBarEditor } from "./top-bar-editor";

export const metadata: Metadata = { title: "Top bar" };

export default async function TopBarPage() {
  await requireStaff();
  const [messages, links] = await Promise.all([listTopBarMessages(), topBarLinkOptions()]);
  return (
    <>
      <PageTitle>Top bar</PageTitle>
      <p className="mb-5 max-w-[640px] text-[15px] text-body">
        The red strip above the header on every page. It shows one message at a time, changing every 3 seconds.
      </p>
      <TopBarEditor initial={messages} links={links} />
    </>
  );
}
