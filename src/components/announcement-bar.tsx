import { TopBarRotator } from "@/components/top-bar-rotator";
import { getTopBarMessages } from "@/lib/site-data";

/**
 * The strip above the header, on every page. Its messages are edited in the
 * admin (Top bar); the four it started with are the original site's three
 * plus the ghee and cold pressed oil one from client round 3. With no
 * messages, there is no bar.
 */
export async function AnnouncementBar() {
  const messages = await getTopBarMessages();
  return <TopBarRotator messages={messages.map((m) => ({ key: m.id, label: m.label, href: m.href, icon: m.icon }))} />;
}
