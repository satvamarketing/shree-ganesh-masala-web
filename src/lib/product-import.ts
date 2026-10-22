import { formatCents, parsePriceInput } from "@/lib/prices";

/**
 * Excel bulk edit (spec: Excel import and export), the planning half.
 *
 * Pure: the uploaded sheet's rows and the current products go in; out come
 * the changes to show staff before anything is saved, and the row-level
 * errors that block saving. Nothing here reads or writes the database.
 */

/** The export's columns, in order. "Handle" is the key and is never changed. */
export const IMPORT_COLUMNS = [
  "Handle",
  "Name",
  "Brand",
  "Departments",
  "Pack size",
  "Units per carton",
  "Carton price",
  "Unit price",
  "Hidden",
  "Description",
] as const;

/** One sheet row: column header → the cell's text. */
export type SheetRow = Record<string, string>;

/** A product as it stands, in the terms the sheet uses (names, not ids). */
export type CurrentProduct = {
  handle: string;
  title: string;
  brand: string;
  departments: string[];
  size: string | null;
  unitsPerCarton: number | null;
  cartonPriceCents: number | null;
  unitPriceCents: number | null;
  hidden: boolean;
  description: string;
};

export type ProductChange = {
  handle: string;
  /** The Excel row it came from (the header is row 1). */
  row: number;
  /** The new values, only for fields that change. */
  update: Partial<Omit<CurrentProduct, "handle">>;
  /** What staff see in the preview: one line per changed field. */
  diffs: { field: string; from: string; to: string }[];
};

export type ImportError = { row: number | null; message: string };

export type ImportPlan = { changes: ProductChange[]; errors: ImportError[] };

const money = (cents: number | null) => (cents === null ? "none" : formatCents(cents));
const text = (value: string | null) => (value === null || value === "" ? "none" : value);
// Cells are read trimmed, so stored values are compared trimmed too: an
// untouched export must never plan a change.
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Finds a name in a list ignoring capitals and spacing; returns its proper spelling. */
function canonical(name: string, list: string[]): string | undefined {
  const key = name.trim().toLowerCase().replace(/\s+/g, " ");
  return list.find((n) => n.toLowerCase() === key);
}

export function planProductImport(
  headers: string[],
  rows: SheetRow[],
  current: CurrentProduct[],
  known: { brands: string[]; departments: string[] },
): ImportPlan {
  const missing = IMPORT_COLUMNS.filter((c) => !headers.includes(c));
  if (missing.length > 0) {
    return {
      changes: [],
      errors: [{ row: null, message: `The file is missing the column${missing.length > 1 ? "s" : ""} ${missing.join(", ")}. Start from a fresh export.` }],
    };
  }

  const byHandle = new Map(current.map((p) => [p.handle, p]));
  const seen = new Set<string>();
  const changes: ProductChange[] = [];
  const errors: ImportError[] = [];

  rows.forEach((cells, index) => {
    const row = index + 2; // the header is row 1
    const cell = (column: (typeof IMPORT_COLUMNS)[number]) => (cells[column] ?? "").trim();
    const handle = cell("Handle");
    const product = byHandle.get(handle);
    if (!product) {
      errors.push({ row, message: `No product has the handle "${handle}". Handles cannot be changed or added here.` });
      return;
    }
    if (seen.has(handle)) {
      errors.push({ row, message: `"${handle}" appears more than once in the file.` });
      return;
    }
    seen.add(handle);

    const update: ProductChange["update"] = {};
    const diffs: ProductChange["diffs"] = [];
    const fail = (message: string) => errors.push({ row, message });

    // Name
    const title = cell("Name");
    if (!title) fail("Name is empty.");
    else if (title !== product.title.trim()) {
      update.title = title;
      diffs.push({ field: "Name", from: product.title, to: title });
    }

    // Brand
    const brand = canonical(cell("Brand"), known.brands);
    if (!brand) fail(`Brand "${cell("Brand")}" is not a brand on the site.`);
    else if (brand !== product.brand) {
      update.brand = brand;
      diffs.push({ field: "Brand", from: product.brand, to: brand });
    }

    // Departments, separated by ";", compared as a set
    const names = cell("Departments").split(";").map((d) => d.trim()).filter(Boolean);
    const departments = names.map((d) => canonical(d, known.departments));
    const unknown = names.filter((_, i) => !departments[i]);
    // Some imported products were never in a department; they may stay so,
    // but the sheet cannot take every department away from one that has them.
    if (names.length === 0 && product.departments.length > 0) fail("Departments is empty.");
    else if (unknown.length > 0) fail(`Department "${unknown.join('", "')}" is not a department on the site.`);
    else if (!sameSet(departments as string[], product.departments)) {
      update.departments = departments as string[];
      diffs.push({ field: "Departments", from: product.departments.join("; "), to: (departments as string[]).join("; ") });
    }

    // Pack size
    const size = cell("Pack size") || null;
    if (size !== (product.size?.trim() || null)) {
      update.size = size;
      diffs.push({ field: "Pack size", from: text(product.size), to: text(size) });
    }

    // Units per carton
    const unitsText = cell("Units per carton");
    const units = unitsText === "" ? null : Number(unitsText);
    if (units !== null && (!Number.isInteger(units) || units < 1 || units > 10_000)) {
      fail(`Units per carton: "${unitsText}" is not a whole number.`);
    } else if (units !== product.unitsPerCarton) {
      update.unitsPerCarton = units;
      diffs.push({ field: "Units per carton", from: text(product.unitsPerCarton?.toString() ?? null), to: text(units?.toString() ?? null) });
    }

    // Prices
    for (const [column, key] of [
      ["Carton price", "cartonPriceCents"],
      ["Unit price", "unitPriceCents"],
    ] as const) {
      const parsed = parsePriceInput(cell(column));
      if (!parsed.ok) {
        fail(`${column}: ${parsed.error}`);
        continue;
      }
      if (parsed.cents !== product[key]) {
        update[key] = parsed.cents;
        diffs.push({ field: column, from: money(product[key]), to: money(parsed.cents) });
      }
    }

    // Hidden
    const hiddenText = cell("Hidden").toLowerCase();
    if (hiddenText !== "yes" && hiddenText !== "no") fail(`Hidden must be Yes or No, not "${cell("Hidden")}".`);
    else if ((hiddenText === "yes") !== product.hidden) {
      update.hidden = hiddenText === "yes";
      diffs.push({ field: "Hidden", from: product.hidden ? "Yes" : "No", to: hiddenText === "yes" ? "Yes" : "No" });
    }

    // Description
    const description = cell("Description");
    if (description !== product.description.trim()) {
      update.description = description;
      diffs.push({ field: "Description", from: text(product.description), to: text(description) });
    }

    if (diffs.length > 0) changes.push({ handle: product.handle, row, update, diffs });
  });

  // All or nothing: one problem anywhere means nothing is saved.
  return errors.length > 0 ? { changes: [], errors } : { changes, errors };
}

/**
 * Identifies a plan by what it changes *from* as well as to, so Save can tell
 * whether the products are still as they were when staff previewed. Target
 * values alone are not enough: if someone sets a price between preview and
 * Save, the file's target is unchanged and the edit would be silently
 * overwritten (found by the end-to-end test).
 */
export function planFingerprint(changes: ProductChange[]): string {
  return changes.map((c) => `${c.handle}:${JSON.stringify(c.diffs)}`).join("|");
}
