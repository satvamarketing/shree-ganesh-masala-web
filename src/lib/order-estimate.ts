import type { ProductPrices } from "@/lib/prices";

/**
 * The order list's estimate (spec: Order list). Pure: lines go in with the
 * buyer's chosen unit and the product's prices; out come each line's price
 * and total and the estimate for the whole list.
 */

export type OrderUnit = "carton" | "unit";

export type OrderLineInput = ProductPrices & { unit: OrderUnit; quantity: number };

export type EstimatedLine<L> = L & {
  /** The price of one of the chosen unit; null is "price on request". */
  eachCents: number | null;
  totalCents: number | null;
};

export type Estimate<L> = {
  lines: EstimatedLine<L>[];
  /** The priced lines added up; null when no line is priced. */
  totalCents: number | null;
  /** How many lines are "price on request". */
  onRequest: number;
};

export function estimateOrder<L extends OrderLineInput>(lines: L[]): Estimate<L> {
  const estimated = lines.map((line) => {
    const eachCents = line.unit === "carton" ? line.cartonPriceCents : line.unitPriceCents;
    return { ...line, eachCents, totalCents: eachCents === null ? null : eachCents * line.quantity };
  });
  // Only priced lines count towards the estimate; a list with none has no
  // total at all rather than a misleading $0.00.
  const priced = estimated.filter((l) => l.totalCents !== null);
  return {
    lines: estimated,
    totalCents: priced.length === 0 ? null : priced.reduce((sum, l) => sum + (l.totalCents ?? 0), 0),
    onRequest: estimated.length - priced.length,
  };
}
