"use server";

import { headers } from "next/headers";
import { getProducts } from "@/lib/catalog-data";
import { sendEnquiryEmails } from "@/lib/enquiry-email";
import { OrderListError, saveOrderList } from "@/lib/enquiry-store";
import { MAX_LINES, readSentLines } from "@/lib/order-list-input";
import { rateLimit } from "@/lib/rate-limit";
import { getBusiness } from "@/lib/site-data";
import { validate, type FieldSpec } from "@/lib/validate";

/** What the order list page shows for a product, read fresh on every visit. */
export type ListProduct = {
  handle: string;
  title: string;
  size: string | null;
  unitsPerCarton: number | null;
  brand: string;
  image: string | null;
  unitPriceCents: number | null;
  cartonPriceCents: number | null;
};

/** The visible products among these handles; hidden or deleted ones are left out. */
export async function lookupOrderProducts(handles: unknown): Promise<ListProduct[]> {
  if (!Array.isArray(handles)) return [];
  const wanted = new Set(handles.filter((h): h is string => typeof h === "string").slice(0, MAX_LINES));
  return (await getProducts())
    .filter((p) => wanted.has(p.handle))
    .map((p) => ({
      handle: p.handle,
      title: p.title,
      size: p.size,
      unitsPerCarton: p.unitsPerCarton,
      brand: p.brand,
      image: p.image,
      unitPriceCents: p.unitPriceCents,
      cartonPriceCents: p.cartonPriceCents,
    }));
}

const ORDER_FIELDS: FieldSpec[] = [
  { key: "name", label: "Your name", required: true, max: 120 },
  { key: "phone", label: "Phone", required: true, max: 40 },
  { key: "email", label: "Email", required: true, email: true, max: 200 },
  { key: "business", label: "Business name", max: 120 },
  { key: "suburb", label: "Suburb", max: 120 },
  { key: "notes", label: "Notes", max: 2000 },
];

/**
 * Sends the visitor's order list (spec: Order list): checks the details and
 * lines, saves it with today's names and prices, then emails the shop and
 * the buyer. Called directly from the page, which clears the list on success.
 */
export async function sendOrderListAction(input: unknown): Promise<{ number: number; copySent: boolean } | { error: string }> {
  const { phone } = await getBusiness();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`order-list:${ip}`)) {
    return { error: `Too many order lists from here just now. Please try again shortly, or call us on ${phone}.` };
  }

  const result = validate(input, ORDER_FIELDS);
  if (!result.ok) return { error: result.error };
  const v = result.values;
  if ((v.phone.match(/\d/g) ?? []).length < 8) return { error: "Phone needs at least 8 digits." };

  const lines = readSentLines((input as { lines?: unknown }).lines);
  if (typeof lines === "string") return { error: lines };

  try {
    const enquiry = await saveOrderList(
      { name: v.name, phone: v.phone, email: v.email, business: v.business, suburb: v.suburb, notes: v.notes },
      lines,
    );
    const { copySent } = await sendEnquiryEmails(enquiry);
    return { number: enquiry.number, copySent };
  } catch (error) {
    if (error instanceof OrderListError) return { error: error.message };
    console.error("[order-list] save failed", error);
    return { error: `We could not send your list just then. Please try again, or call us on ${phone}.` };
  }
}
