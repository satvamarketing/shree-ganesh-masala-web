import type { OrderUnit } from "@/lib/order-estimate";
import type { ProductPrices } from "@/lib/prices";

/**
 * The order list's rules shared by the browser and the server (spec: Order
 * list): what a line is, its limits, and how a sent list is read back.
 */

export type ListLine = { handle: string; unit: OrderUnit; quantity: number };

export const MAX_QUANTITY = 9999;
export const MAX_LINES = 200;

export function isListLine(value: unknown): value is ListLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.handle === "string" &&
    line.handle.length > 0 &&
    line.handle.length <= 200 &&
    (line.unit === "carton" || line.unit === "unit") &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) >= 1 &&
    (line.quantity as number) <= MAX_QUANTITY
  );
}

/** Cartons when the shop prices them (or prices nothing: it is a wholesaler); units when only they have a price. */
export function defaultUnit(prices: ProductPrices): OrderUnit {
  return prices.cartonPriceCents === null && prices.unitPriceCents !== null ? "unit" : "carton";
}

/**
 * A sent list's lines, or the reason it cannot be sent. Repeated lines for
 * the same product and unit are added together.
 */
export function readSentLines(value: unknown): ListLine[] | string {
  if (!Array.isArray(value) || value.length === 0) return "Your order list is empty.";
  if (value.length > MAX_LINES) return `An order list can hold up to ${MAX_LINES} lines.`;
  if (!value.every(isListLine)) return "Something in your order list is not right. Reload the page and try again.";
  const merged: ListLine[] = [];
  for (const line of value) {
    const same = merged.find((m) => m.handle === line.handle && m.unit === line.unit);
    if (same) same.quantity = Math.min(MAX_QUANTITY, same.quantity + line.quantity);
    else merged.push({ handle: line.handle, unit: line.unit, quantity: line.quantity });
  }
  return merged;
}
