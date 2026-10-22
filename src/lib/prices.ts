/**
 * Prices (spec: Prices). Stored as integer cents; both a product's prices are
 * optional, and no price means "Enquire for price" on the site.
 */

export type ParsedPrice = { ok: true; cents: number | null } | { ok: false; error: string };

/** The most a single price can be; anything above is a typing slip. */
const MAX_CENTS = 100_000_00;

/**
 * Reads a price as staff type it ("12", "12.5", "$12.50", "1,250.00").
 * Empty means no price. Zero is refused: every price on the old Shopify store
 * was $0.00, so a zero is far likelier a mistake than a free product.
 */
export function parsePriceInput(input: string): ParsedPrice {
  // Only a truly empty box means "no price"; a stray "$" is a slip.
  if (input.trim() === "") return { ok: true, cents: null };
  const text = input.trim().replace(/^\$/, "").replace(/,/g, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return { ok: false, error: `"${input.trim()}" is not a price. Use a number like 12.50.` };
  }
  const [dollars, fraction = ""] = text.split(".");
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
  if (cents === 0) return { ok: false, error: "A price of $0 is not allowed. Leave it empty to show “Enquire for price”." };
  if (cents > MAX_CENTS) return { ok: false, error: `"${input.trim()}" is more than the largest price allowed.` };
  return { ok: true, cents };
}

const AUD = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", currencyDisplay: "narrowSymbol" });

/** 1250 → "$12.50". */
export function formatCents(cents: number): string {
  return AUD.format(cents / 100);
}
