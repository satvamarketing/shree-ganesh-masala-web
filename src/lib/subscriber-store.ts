import "server-only";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";

/**
 * Newsletter subscribers (spec: Newsletter). The public form adds them; staff
 * see, export and remove them in the admin after requireStaff().
 */

/** Adds an address; one already on the list is left as it is. */
export async function addSubscriber(email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  await prisma.subscriber.upsert({ where: { email: address }, create: { email: address }, update: {} });
}

export const SUBSCRIBER_PAGE_SIZE = 50;

export async function listSubscribers({ q, page }: { q: string; page: number }) {
  const where = q ? { email: { contains: q.toLowerCase() } } : {};
  const total = await prisma.subscriber.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / SUBSCRIBER_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const rows = await prisma.subscriber.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (current - 1) * SUBSCRIBER_PAGE_SIZE,
    take: SUBSCRIBER_PAGE_SIZE,
  });
  return { total, page: current, pageCount, rows };
}

export async function removeSubscriber(id: string): Promise<string | null> {
  const row = await prisma.subscriber.findUnique({ where: { id } });
  if (!row) return null;
  await prisma.subscriber.delete({ where: { id } });
  return row.email;
}

/** Every subscriber, oldest first, as an Excel file: email and date joined. */
export async function buildSubscriberWorkbook(): Promise<Buffer> {
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: "asc" } });
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet("Subscribers", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = [
    { header: "Email", key: "email", width: 40 },
    { header: "Joined", key: "joined", width: 14 },
  ];
  sheet.getRow(1).font = { bold: true };
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Brisbane" });
  for (const r of rows) sheet.addRow({ email: r.email, joined: day.format(r.createdAt) });
  return Buffer.from(await book.xlsx.writeBuffer());
}
