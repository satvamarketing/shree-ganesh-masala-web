import { describe, expect, it } from "vitest";
import { estimateOrder } from "./order-estimate";

describe("estimateOrder", () => {
  it("totals a priced line in the unit the buyer chose", () => {
    const estimate = estimateOrder([
      { handle: "kaju-katli", unit: "carton", quantity: 3, cartonPriceCents: 4000, unitPriceCents: 250 },
    ]);
    expect(estimate.lines).toEqual([
      expect.objectContaining({ handle: "kaju-katli", eachCents: 4000, totalCents: 12000 }),
    ]);
    expect(estimate.totalCents).toBe(12000);
    expect(estimate.onRequest).toBe(0);
  });

  it("marks a line price on request when its chosen unit has no price, without working one out", () => {
    const estimate = estimateOrder([
      { handle: "besan-laddu", unit: "unit", quantity: 12, cartonPriceCents: 4800, unitPriceCents: null },
    ]);
    expect(estimate.lines).toEqual([
      expect.objectContaining({ handle: "besan-laddu", eachCents: null, totalCents: null }),
    ]);
    expect(estimate.totalCents).toBeNull();
    expect(estimate.onRequest).toBe(1);
  });

  it("estimates a mixed list from its priced lines only, keeping the buyer's order", () => {
    const estimate = estimateOrder([
      { handle: "kaju-katli", unit: "carton", quantity: 2, cartonPriceCents: 4000, unitPriceCents: 250 },
      { handle: "amchur-powder", unit: "carton", quantity: 1, cartonPriceCents: null, unitPriceCents: 199 },
      { handle: "mango-pickle", unit: "unit", quantity: 5, cartonPriceCents: null, unitPriceCents: 350 },
    ]);
    expect(estimate.lines.map((l) => [l.handle, l.eachCents, l.totalCents])).toEqual([
      ["kaju-katli", 4000, 8000],
      ["amchur-powder", null, null],
      ["mango-pickle", 350, 1750],
    ]);
    expect(estimate.totalCents).toBe(9750);
    expect(estimate.onRequest).toBe(1);
  });

  it("has nothing to estimate for an empty list", () => {
    expect(estimateOrder([])).toEqual({ lines: [], totalCents: null, onRequest: 0 });
  });
});
