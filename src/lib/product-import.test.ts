import { describe, expect, it } from "vitest";
import { type CurrentProduct, IMPORT_COLUMNS, planFingerprint, planProductImport, type SheetRow } from "./product-import";

const known = { brands: ["Shree Ganesh", "Amdavadi"], departments: ["Herbs & Spices", "Snacks", "Pickles"] };

const masala: CurrentProduct = {
  handle: "ganesh-tea-masala-100gx10",
  title: "Ganesh Tea Masala",
  brand: "Shree Ganesh",
  departments: ["Herbs & Spices"],
  size: "100g",
  unitsPerCarton: 10,
  cartonPriceCents: null,
  unitPriceCents: null,
  hidden: false,
  description: "Black tea spices.",
};

/** A sheet row exactly as the export writes this product. */
function exported(p: CurrentProduct): SheetRow {
  return {
    Handle: p.handle,
    Name: p.title,
    Brand: p.brand,
    Departments: p.departments.join("; "),
    "Pack size": p.size ?? "",
    "Units per carton": p.unitsPerCarton?.toString() ?? "",
    "Carton price": p.cartonPriceCents === null ? "" : (p.cartonPriceCents / 100).toFixed(2),
    "Unit price": p.unitPriceCents === null ? "" : (p.unitPriceCents / 100).toFixed(2),
    Hidden: p.hidden ? "Yes" : "No",
    Description: p.description,
  };
}

const headers = [...IMPORT_COLUMNS];

describe("planProductImport", () => {
  it("plans nothing for a file nobody edited", () => {
    expect(planProductImport(headers, [exported(masala)], [masala], known)).toEqual({ changes: [], errors: [] });
  });

  it("plans the prices staff typed in, and nothing else", () => {
    const row = { ...exported(masala), "Carton price": "32", "Unit price": "$3.50" };
    expect(planProductImport(headers, [row], [masala], known)).toEqual({
      changes: [
        {
          handle: "ganesh-tea-masala-100gx10",
          row: 2,
          update: { cartonPriceCents: 3200, unitPriceCents: 350 },
          diffs: [
            { field: "Carton price", from: "none", to: "$32.00" },
            { field: "Unit price", from: "none", to: "$3.50" },
          ],
        },
      ],
      errors: [],
    });
  });

  it("names the Excel row of every problem, and plans nothing when there is one", () => {
    const plan = planProductImport(
      headers,
      [
        { ...exported(masala), "Carton price": "abc" },
        { ...exported(masala), Handle: "no-such-product" },
        exported(masala),
      ],
      [masala],
      known,
    );
    expect(plan.changes).toEqual([]);
    expect(plan.errors.map((e) => e.row)).toEqual([2, 3, 4]);
    expect(plan.errors[0].message).toMatch(/Carton price/);
    expect(plan.errors[1].message).toMatch(/no-such-product/);
    expect(plan.errors[2].message).toMatch(/more than once/);
  });

  it("plans changes to every other column, matching names however they are capitalised", () => {
    const row = {
      ...exported(masala),
      Name: "Ganesh Chai Masala",
      Brand: "amdavadi",
      Departments: "snacks;  Herbs & Spices",
      "Pack size": "200g",
      "Units per carton": "20",
      Hidden: "yes",
      Description: "Spiced tea blend.",
    };
    const [change] = planProductImport(headers, [row], [masala], known).changes;
    expect(change.update).toEqual({
      title: "Ganesh Chai Masala",
      brand: "Amdavadi",
      departments: ["Snacks", "Herbs & Spices"],
      size: "200g",
      unitsPerCarton: 20,
      hidden: true,
      description: "Spiced tea blend.",
    });
    expect(change.diffs.map((d) => d.field)).toEqual([
      "Name",
      "Brand",
      "Departments",
      "Pack size",
      "Units per carton",
      "Hidden",
      "Description",
    ]);
  });

  it("does not count reordered departments as a change", () => {
    const twoDepartments = { ...masala, departments: ["Herbs & Spices", "Pickles"] };
    const row = { ...exported(twoDepartments), Departments: "Pickles; Herbs & Spices" };
    expect(planProductImport(headers, [row], [twoDepartments], known).changes).toEqual([]);
  });

  it("does not count whitespace around a value as a change", () => {
    const padded = { ...masala, title: "Ganesh Tea Masala ", description: "Black tea spices. " };
    const row = { ...exported(padded), Name: "Ganesh Tea Masala", Description: "Black tea spices." };
    expect(planProductImport(headers, [row], [padded], known).changes).toEqual([]);
  });

  it("lets a product with no department stay that way, but not lose all of them", () => {
    const loose = { ...masala, departments: [] };
    expect(planProductImport(headers, [exported(loose)], [loose], known)).toEqual({ changes: [], errors: [] });
    const emptied = planProductImport(headers, [{ ...exported(masala), Departments: "" }], [masala], known);
    expect(emptied.errors.map((e) => e.message)).toEqual([expect.stringMatching(/Departments is empty/)]);
  });

  it("refuses unknown brands and departments, bad numbers and a blank name", () => {
    const plan = planProductImport(
      headers,
      [
        {
          ...exported(masala),
          Name: " ",
          Brand: "Nobody Foods",
          Departments: "Snacks; Toys",
          "Units per carton": "ten",
          Hidden: "maybe",
        },
      ],
      [masala],
      known,
    );
    const messages = plan.errors.map((e) => e.message).join(" | ");
    expect(plan.changes).toEqual([]);
    for (const expected of [/Name/, /Nobody Foods/, /Toys/, /Units per carton/, /Hidden/]) {
      expect(messages).toMatch(expected);
    }
  });

  it("fingerprints what a plan changes from, so an edit in between is noticed", () => {
    const row = { ...exported(masala), "Carton price": "45" };
    const previewed = planProductImport(headers, [row], [masala], known);
    // Someone else sets a carton price before Save; the file still says 45.
    const meanwhile = { ...masala, cartonPriceCents: 9999 };
    const atSave = planProductImport(headers, [row], [meanwhile], known);
    expect(atSave.changes[0].update).toEqual(previewed.changes[0].update);
    expect(planFingerprint(atSave.changes)).not.toBe(planFingerprint(previewed.changes));
    // Planning again with nothing changed in between gives the same fingerprint.
    expect(planFingerprint(planProductImport(headers, [row], [masala], known).changes)).toBe(
      planFingerprint(previewed.changes),
    );
  });

  it("refuses a file missing a column", () => {
    const plan = planProductImport(
      headers.filter((h) => h !== "Unit price"),
      [exported(masala)],
      [masala],
      known,
    );
    expect(plan).toEqual({
      changes: [],
      errors: [{ row: null, message: expect.stringMatching(/Unit price/) }],
    });
  });
});
