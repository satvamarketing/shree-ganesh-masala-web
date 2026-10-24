import { type BusinessRow, DAYS } from "@/lib/business";

/**
 * Reads the admin's business details form (spec: Business details) into a
 * row, or the problems to show beside each field.
 */

export const STATES = ["QLD", "NSW", "VIC", "SA", "WA", "TAS", "NT", "ACT"] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export type BusinessErrors = Partial<Record<keyof BusinessRow, string>>;

export function readBusinessForm(form: FormData): { values: BusinessRow } | { errors: BusinessErrors } {
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const errors: BusinessErrors = {};
  const values: BusinessRow = {
    phone: text("phone"),
    email: text("email"),
    street: text("street"),
    suburb: text("suburb"),
    state: text("state"),
    postcode: text("postcode"),
    openDays: DAYS.filter((d) => form.get(`day-${d.key}`) === "on")
      .map((d) => d.key)
      .join(","),
    opensAt: text("opensAt"),
    closesAt: text("closesAt"),
    gstNote: text("gstNote"),
    abn: text("abn"),
    facebook: text("facebook"),
    instagram: text("instagram"),
  };

  if ((values.phone.match(/\d/g) ?? []).length < 8 || values.phone.length > 20) {
    errors.phone = "Enter a phone number with at least 8 digits.";
  }
  if (!EMAIL.test(values.email) || values.email.length > 120) errors.email = "Enter a valid email address.";
  if (!values.street || values.street.length > 80) errors.street = "Enter the street address (up to 80 characters).";
  if (!values.suburb || values.suburb.length > 40) errors.suburb = "Enter the suburb.";
  if (!(STATES as readonly string[]).includes(values.state)) errors.state = "Choose a state.";
  if (!/^\d{4}$/.test(values.postcode)) errors.postcode = "A postcode is 4 digits.";
  if (!values.openDays) errors.openDays = "Tick at least one day you are open.";
  if (!TIME.test(values.opensAt)) errors.opensAt = "Enter an opening time.";
  if (!TIME.test(values.closesAt)) errors.closesAt = "Enter a closing time.";
  else if (TIME.test(values.opensAt) && values.closesAt <= values.opensAt) {
    errors.closesAt = "Closing time must be after opening time.";
  }
  if (values.gstNote.length > 120) errors.gstNote = "Keep the GST note under 120 characters.";

  if (values.abn) {
    const digits = values.abn.replace(/\s/g, "");
    if (!/^\d{11}$/.test(digits)) errors.abn = "An ABN is 11 digits.";
    else values.abn = `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  for (const [key, host] of [
    ["facebook", "facebook.com"],
    ["instagram", "instagram.com"],
  ] as const) {
    const url = values[key];
    if (!url) continue;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(host)) throw new Error();
    } catch {
      errors[key] = `Paste the full address of your page, starting https://www.${host}/`;
    }
  }

  return Object.keys(errors).length > 0 ? { errors } : { values };
}
