import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { EnquiryStatus, EnquiryType } from "@/lib/enquiry-kinds";
import { estimateOrder, type OrderUnit } from "@/lib/order-estimate";

/**
 * Enquiries and order lists (spec: Enquiries). Visitors' submissions are
 * saved here first; emails are sent afterwards and may fail without losing
 * anything. The admin reads and updates them through the functions below,
 * after requireStaff().
 */

const withLines = { lines: { orderBy: { position: "asc" as const } } };
export type EnquiryWithLines = Prisma.EnquiryGetPayload<{ include: typeof withLines }>;

export async function saveContactEnquiry(values: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<EnquiryWithLines> {
  return prisma.enquiry.create({ data: { type: "CONTACT", ...values }, include: withLines });
}

export type OrderDetails = {
  name: string;
  phone: string;
  email: string;
  business: string;
  suburb: string;
  notes: string;
};
export type OrderRequestLine = { handle: string; unit: OrderUnit; quantity: number };

/** A problem the buyer can fix, shown to them as it is. */
export class OrderListError extends Error {}

/**
 * Saves an order list with each line as it is now: the product's current
 * name, pack and price for the chosen unit. Prices come from the database,
 * never from the browser.
 */
export async function saveOrderList(details: OrderDetails, lines: OrderRequestLine[]): Promise<EnquiryWithLines> {
  const products = await prisma.product.findMany({
    where: { handle: { in: lines.map((l) => l.handle) }, hidden: false },
  });
  const byHandle = new Map(products.map((p) => [p.handle, p]));
  if (lines.some((l) => !byHandle.has(l.handle))) {
    throw new OrderListError(
      "Some products in your list are no longer on our website. Reload this page to see your list as it is now, then send it again.",
    );
  }

  const estimate = estimateOrder(
    lines.map((l) => {
      const product = byHandle.get(l.handle)!;
      return { ...l, product, unitPriceCents: product.unitPriceCents, cartonPriceCents: product.cartonPriceCents };
    }),
  );
  return prisma.enquiry.create({
    data: {
      type: "ORDER_LIST",
      name: details.name,
      phone: details.phone,
      email: details.email,
      business: details.business,
      suburb: details.suburb,
      message: details.notes,
      lines: {
        create: estimate.lines.map((l, position) => ({
          position,
          productId: l.product.id,
          handle: l.product.handle,
          title: l.product.title,
          size: l.product.size,
          unitsPerCarton: l.product.unitsPerCarton,
          unit: l.unit,
          quantity: l.quantity,
          priceCents: l.eachCents,
        })),
      },
    },
    include: withLines,
  });
}

/** The estimate of a saved order list, from the prices it was sent with. */
export function estimateSaved(lines: EnquiryWithLines["lines"]) {
  return estimateOrder(
    lines.map((l) => ({
      ...l,
      unit: l.unit as OrderUnit,
      unitPriceCents: l.unit === "unit" ? l.priceCents : null,
      cartonPriceCents: l.unit === "carton" ? l.priceCents : null,
    })),
  );
}

/**
 * How many enquiries gave this address in the last hour. The sender's copy
 * repeats what they typed, so without a limit the forms could be used to
 * send messages to other people's inboxes from the shop's address.
 */
export async function recentCopies(email: string): Promise<number> {
  return prisma.enquiry.count({
    where: { email: { equals: email, mode: "insensitive" }, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
  });
}

export const INBOX_PAGE_SIZE = 30;

export async function listEnquiries({
  q,
  status,
  type,
  page,
}: {
  q: string;
  status: EnquiryStatus | null;
  type: EnquiryType | null;
  page: number;
}) {
  const and: Prisma.EnquiryWhereInput[] = [];
  if (status) and.push({ status });
  if (type) and.push({ type });
  if (q) {
    const number = /^#?(\d{1,9})$/.exec(q)?.[1];
    const contains = { contains: q, mode: "insensitive" as const };
    and.push({
      OR: [
        ...(number ? [{ number: Number(number) }] : []),
        { name: contains },
        { email: contains },
        { phone: contains },
        { business: contains },
        { suburb: contains },
        { subject: contains },
        { message: contains },
        { lines: { some: { title: contains } } },
      ],
    });
  }
  const where: Prisma.EnquiryWhereInput = { AND: and };

  const total = await prisma.enquiry.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / INBOX_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const rows = await prisma.enquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (current - 1) * INBOX_PAGE_SIZE,
    take: INBOX_PAGE_SIZE,
    include: withLines,
  });
  return { total, page: current, pageCount, rows };
}

export async function getEnquiry(id: string): Promise<EnquiryWithLines | null> {
  return prisma.enquiry.findUnique({ where: { id }, include: withLines });
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await prisma.enquiry.update({ where: { id }, data: { status } });
}

export async function countNewEnquiries(): Promise<number> {
  return prisma.enquiry.count({ where: { status: "NEW" } });
}
