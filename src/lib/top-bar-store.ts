import "server-only";
import { prisma } from "@/lib/db";
import type { TopBarMessageInput } from "@/lib/top-bar-input";

export async function listTopBarMessages() {
  return prisma.topBarMessage.findMany({ orderBy: { position: "asc" }, select: { id: true, label: true, href: true, icon: true } });
}

/** Replaces the whole bar, in order, in one transaction. */
export async function saveTopBarMessages(messages: TopBarMessageInput[]): Promise<void> {
  await prisma.$transaction([
    prisma.topBarMessage.deleteMany(),
    prisma.topBarMessage.createMany({ data: messages.map((m, position) => ({ ...m, position })) }),
  ]);
}
