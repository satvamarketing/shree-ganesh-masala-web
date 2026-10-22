/**
 * Reads and checks the speciality row form (spec: home page specialities).
 * Pure; the store checks that the department and products exist.
 */

export const MAX_ROW_PRODUCTS = 24;

export type SpecialityInput = {
  title: string;
  blurb: string;
  departmentId: string | null;
  /** In the order staff arranged them. */
  productIds: string[];
};

export function readSpecialityForm(
  form: FormData,
): { ok: true; data: SpecialityInput } | { ok: false; errors: Record<string, string> } {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const errors: Record<string, string> = {};

  const title = text("title");
  if (!title) errors.title = "Give the row a title.";
  else if (title.length > 60) errors.title = "Keep the title under 60 characters.";

  const blurb = text("blurb");
  if (blurb.length > 200) errors.blurb = "Keep the subtitle under 200 characters.";

  const productIds = form.getAll("productIds").map(String).filter(Boolean);
  if (new Set(productIds).size !== productIds.length) errors.products = "A product is in the row twice.";
  else if (productIds.length > MAX_ROW_PRODUCTS) {
    errors.products = `A row holds up to ${MAX_ROW_PRODUCTS} products; this one has ${productIds.length}.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { title, blurb, departmentId: text("departmentId") || null, productIds } };
}
