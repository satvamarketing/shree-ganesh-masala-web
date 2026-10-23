import { TOP_BAR_ICONS } from "@/lib/top-bar-icons";

/**
 * Reads and checks the whole top bar as staff left it (spec: top bar). Pure;
 * the caller supplies the links that exist today.
 */

/** About this many fit across a phone in the bar's capitals. */
export const TOP_BAR_LABEL_MAX = 34;
export const TOP_BAR_MAX_MESSAGES = 8;

export type TopBarMessageInput = { label: string; href: string; icon: string };

export function readTopBarMessages(
  raw: unknown,
  allowedHrefs: Set<string>,
): { ok: true; messages: TopBarMessageInput[] } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const list = Array.isArray(raw) ? raw : [];
  if (list.length > TOP_BAR_MAX_MESSAGES) {
    return { ok: false, errors: { form: `The bar holds up to ${TOP_BAR_MAX_MESSAGES} messages; there are ${list.length}.` } };
  }
  const messages = list.map((item, i) => {
    const m = (item ?? {}) as Record<string, unknown>;
    const label = String(m.label ?? "").trim().replace(/\s+/g, " ");
    const href = String(m.href ?? "");
    const icon = String(m.icon ?? "");
    if (!label) errors[`${i}.label`] = "Write the message.";
    else if (label.length > TOP_BAR_LABEL_MAX) {
      errors[`${i}.label`] = `Keep it to ${TOP_BAR_LABEL_MAX} characters so it fits on a phone (this is ${label.length}).`;
    }
    if (href !== "" && !allowedHrefs.has(href)) errors[`${i}.href`] = "That page no longer exists. Choose another.";
    if (icon !== "" && !(icon in TOP_BAR_ICONS)) errors[`${i}.icon`] = "Choose an icon from the list.";
    return { label, href, icon };
  });
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, messages };
}
