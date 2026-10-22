import { parsePriceInput } from "@/lib/prices";

/** A product as the admin form submits it, checked and in storage units. */
export type ProductInput = {
  title: string;
  brandId: string;
  departmentIds: string[];
  size: string | null;
  unitsPerCarton: number | null;
  description: string;
  unitPriceCents: number | null;
  cartonPriceCents: number | null;
  hidden: boolean;
};

export type ProductFormResult =
  | { ok: true; data: ProductInput }
  | { ok: false; errors: Partial<Record<keyof ProductFormFields, string>> };

/** The form's field names, which is what errors are keyed by. */
type ProductFormFields = {
  title: string;
  brandId: string;
  departmentIds: string;
  size: string;
  unitsPerCarton: string;
  description: string;
  unitPrice: string;
  cartonPrice: string;
};

const LIMITS = { title: 120, size: 30, description: 1000 };

/**
 * Reads and checks the admin product form. Every problem is reported against
 * its field, so the form can show them all at once.
 */
export function readProductForm(form: FormData): ProductFormResult {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const errors: Partial<Record<keyof ProductFormFields, string>> = {};

  const title = text("title");
  if (!title) errors.title = "Enter the product's name.";
  else if (title.length > LIMITS.title) errors.title = `Keep the name under ${LIMITS.title} characters.`;

  const brandId = text("brandId");
  if (!brandId) errors.brandId = "Choose a brand.";

  const departmentIds = form.getAll("departmentIds").map(String).filter(Boolean);
  if (departmentIds.length === 0) errors.departmentIds = "Choose at least one department.";

  const size = text("size");
  if (size.length > LIMITS.size) errors.size = `Keep the pack size under ${LIMITS.size} characters.`;

  const unitsText = text("unitsPerCarton");
  let unitsPerCarton: number | null = null;
  if (unitsText) {
    const n = Number(unitsText);
    if (!Number.isInteger(n) || n < 1 || n > 10_000) errors.unitsPerCarton = "Enter a whole number, like 12.";
    else unitsPerCarton = n;
  }

  const description = text("description");
  if (description.length > LIMITS.description) {
    errors.description = `Keep the description under ${LIMITS.description} characters.`;
  }

  const unit = parsePriceInput(text("unitPrice"));
  if (!unit.ok) errors.unitPrice = unit.error;
  const carton = parsePriceInput(text("cartonPrice"));
  if (!carton.ok) errors.cartonPrice = carton.error;

  if (Object.keys(errors).length > 0 || !unit.ok || !carton.ok) return { ok: false, errors };

  return {
    ok: true,
    data: {
      title,
      brandId,
      departmentIds,
      size: size || null,
      unitsPerCarton,
      description,
      unitPriceCents: unit.cents,
      cartonPriceCents: carton.cents,
      hidden: form.get("hidden") === "on",
    },
  };
}
