/**
 * Enquiry statuses and types as staff see them (spec: Enquiries). Kept apart
 * from the store so the admin's client components can use the labels.
 */

export type EnquiryStatus = "NEW" | "QUOTED" | "COMPLETED" | "CANCELLED";
export type EnquiryType = "CONTACT" | "ORDER_LIST";

export const STATUSES: { value: EnquiryStatus; label: string; param: string }[] = [
  { value: "NEW", label: "New", param: "new" },
  { value: "QUOTED", label: "Quoted", param: "quoted" },
  { value: "COMPLETED", label: "Completed", param: "completed" },
  { value: "CANCELLED", label: "Cancelled", param: "cancelled" },
];

export const TYPES: { value: EnquiryType; label: string; param: string }[] = [
  { value: "CONTACT", label: "Messages", param: "messages" },
  { value: "ORDER_LIST", label: "Order lists", param: "order-lists" },
];

export const statusLabel = (status: EnquiryStatus) => STATUSES.find((s) => s.value === status)?.label ?? status;

/** Status pill colours: new stands out, finished ones recede. */
export const STATUS_STYLES: Record<EnquiryStatus, string> = {
  NEW: "bg-red text-white",
  QUOTED: "bg-gold text-ink",
  COMPLETED: "border border-line-deep bg-sand text-muted",
  CANCELLED: "border border-line-deep bg-sand text-muted line-through",
};

/** "3 cartons of 20", "1 carton", "12 units". */
export function quantityText(line: { unit: string; quantity: number; unitsPerCarton: number | null }): string {
  if (line.unit === "carton") {
    const cartons = line.quantity === 1 ? "1 carton" : `${line.quantity} cartons`;
    return line.unitsPerCarton ? `${cartons} of ${line.unitsPerCarton}` : cartons;
  }
  return line.quantity === 1 ? "1 unit" : `${line.quantity} units`;
}

const WHEN = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Brisbane",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "24 Oct 2026, 3:05 pm", in the shop's time. */
export const formatWhen = (date: Date) => WHEN.format(date);

const AGO = new Intl.RelativeTimeFormat("en-AU", { numeric: "auto" });

/** "5 minutes ago", "yesterday"; older than a week, the date. */
export function timeAgo(date: Date, now: Date): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  if (seconds > -60) return "just now";
  if (seconds > -3600) return AGO.format(Math.round(seconds / 60), "minute");
  if (seconds > -86400) return AGO.format(Math.round(seconds / 3600), "hour");
  if (seconds > -7 * 86400) return AGO.format(Math.round(seconds / 86400), "day");
  return formatWhen(date);
}
