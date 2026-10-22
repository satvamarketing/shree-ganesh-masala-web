import { describe, expect, it } from "vitest";
import { readProductForm } from "./product-input";

function form(fields: Record<string, string | string[]>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const value of [v].flat()) f.append(k, value);
  return f;
}

const valid = {
  title: "Ganesh Tea Masala",
  brandId: "b1",
  departmentIds: ["d1", "d2"],
  size: "100g",
  unitsPerCarton: "10",
  description: "Black tea spices.",
  unitPrice: "3.50",
  cartonPrice: "$32",
};

describe("readProductForm", () => {
  it("reads a complete product, prices in cents", () => {
    expect(readProductForm(form(valid))).toEqual({
      ok: true,
      data: {
        title: "Ganesh Tea Masala",
        brandId: "b1",
        departmentIds: ["d1", "d2"],
        size: "100g",
        unitsPerCarton: 10,
        description: "Black tea spices.",
        unitPriceCents: 350,
        cartonPriceCents: 3200,
        hidden: false,
      },
    });
  });

  it("turns empty optional boxes into nothing, and reads the hidden tick", () => {
    const result = readProductForm(
      form({ ...valid, size: "", unitsPerCarton: "", description: "", unitPrice: "", cartonPrice: "", hidden: "on" }),
    );
    expect(result).toMatchObject({
      ok: true,
      data: { size: null, unitsPerCarton: null, description: "", unitPriceCents: null, cartonPriceCents: null, hidden: true },
    });
  });

  it("names every problem, field by field", () => {
    const result = readProductForm(
      form({ ...valid, title: "  ", departmentIds: [], unitsPerCarton: "ten", unitPrice: "abc", cartonPrice: "0" }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ["cartonPrice", "departmentIds", "title", "unitPrice", "unitsPerCarton"].sort(),
    );
  });
});
