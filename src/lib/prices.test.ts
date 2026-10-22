import { describe, expect, it } from "vitest";
import { formatCents, parsePriceInput } from "./prices";

describe("parsePriceInput", () => {
  it("reads the ways staff type a price, as cents", () => {
    expect(parsePriceInput("12")).toEqual({ ok: true, cents: 1200 });
    expect(parsePriceInput("12.5")).toEqual({ ok: true, cents: 1250 });
    expect(parsePriceInput("12.50")).toEqual({ ok: true, cents: 1250 });
    expect(parsePriceInput("$12.50")).toEqual({ ok: true, cents: 1250 });
    expect(parsePriceInput(" 1,250.00 ")).toEqual({ ok: true, cents: 125000 });
    expect(parsePriceInput("0.99")).toEqual({ ok: true, cents: 99 });
  });

  it("treats an empty box as no price", () => {
    expect(parsePriceInput("")).toEqual({ ok: true, cents: null });
    expect(parsePriceInput("   ")).toEqual({ ok: true, cents: null });
  });

  it("refuses anything that is not a sensible price", () => {
    for (const bad of ["abc", "-3", "12.555", "1e3", "12..5", "$", "0", "0.00"]) {
      expect(parsePriceInput(bad).ok, bad).toBe(false);
    }
  });
});

describe("formatCents", () => {
  it("shows Australian dollars with cents", () => {
    expect(formatCents(1250)).toBe("$12.50");
    expect(formatCents(99)).toBe("$0.99");
    expect(formatCents(125000)).toBe("$1,250.00");
  });
});
