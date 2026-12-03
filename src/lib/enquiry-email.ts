import "server-only";
import { site } from "@/data/site";
import type { Business } from "@/lib/business";
import { quantityText } from "@/lib/enquiry-kinds";
import { estimateSaved, recentCopies, type EnquiryWithLines } from "@/lib/enquiry-store";
import { escapeHtml, sendEmail } from "@/lib/mailer";
import { formatCents } from "@/lib/prices";
import { absoluteUrl } from "@/lib/seo";
import { getBusiness } from "@/lib/site-data";

/**
 * The two emails a new enquiry sends (spec: Email): an alert to the shop and
 * a copy to the sender. The enquiry is already saved, so a failed email is
 * logged and never shown to the visitor as a failure.
 */

/** Copies one address may receive per hour; beyond it only the shop is told. */
const COPIES_PER_HOUR = 3;

type Email = { subject: string; text: string; html: string };

function details(enquiry: EnquiryWithLines): [string, string][] {
  const rows: [string, string][] = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone],
    ["Business", enquiry.business],
    ["Suburb", enquiry.suburb],
  ];
  if (enquiry.type === "CONTACT") rows.push(["Subject", enquiry.subject], ["Message", enquiry.message]);
  else rows.push(["Notes", enquiry.message]);
  return rows.filter(([, value]) => value !== "");
}

function linesBlock(enquiry: EnquiryWithLines, gstNote: string): { text: string; html: string } {
  if (enquiry.type !== "ORDER_LIST") return { text: "", html: "" };
  const estimate = estimateSaved(enquiry.lines);
  const name = (l: EnquiryWithLines["lines"][number]) => (l.size ? `${l.title} ${l.size}` : l.title);
  const price = (l: (typeof estimate.lines)[number]) =>
    l.totalCents === null ? "price on request" : `${formatCents(l.eachCents!)} each, ${formatCents(l.totalCents)}`;
  const total =
    estimate.totalCents === null
      ? "All prices on request."
      : `Estimated total: ${formatCents(estimate.totalCents)}` +
        (estimate.onRequest > 0 ? ` for the priced lines (${estimate.onRequest} on request).` : ".");

  const text =
    estimate.lines.map((l) => `- ${quantityText(l)}: ${name(l)} (${price(l)})`).join("\n") +
    `\n\n${total}\n${gstNote}`;
  const html =
    `<table cellpadding="6" style="border-collapse:collapse">` +
    `<tr><th align="left">Product</th><th align="left">Quantity</th><th align="right">Price</th></tr>` +
    estimate.lines
      .map(
        (l) =>
          `<tr><td>${escapeHtml(name(l))}</td><td>${escapeHtml(quantityText(l))}</td>` +
          `<td align="right">${escapeHtml(price(l))}</td></tr>`,
      )
      .join("") +
    `</table><p><strong>${escapeHtml(total)}</strong><br>${escapeHtml(gstNote)}</p>`;
  return { text, html };
}

function table(rows: [string, string][]): string {
  return (
    `<table cellpadding="6">` +
    rows
      .map(([label, value]) => `<tr><td valign="top"><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value).replace(/\n/g, "<br>")}</td></tr>`)
      .join("") +
    `</table>`
  );
}

export function shopAlert(enquiry: EnquiryWithLines, business: Business): Email {
  const order = enquiry.type === "ORDER_LIST";
  const subject = order
    ? `Order list #${enquiry.number} from ${enquiry.name}`
    : `Website enquiry #${enquiry.number}: ${enquiry.subject}`;
  const link = absoluteUrl(`/admin/enquiries/${enquiry.id}`);
  const rows = details(enquiry);
  const lines = linesBlock(enquiry, business.gstNote);
  return {
    subject,
    text:
      rows.map(([label, value]) => `${label}: ${value}`).join("\n") +
      (lines.text ? `\n\n${lines.text}` : "") +
      `\n\nOpen it in the admin: ${link}`,
    html:
      `<h2>${escapeHtml(subject)}</h2>${table(rows)}${lines.html}` +
      `<p><a href="${escapeHtml(link)}">Open it in the admin</a></p>`,
  };
}

export function senderCopy(enquiry: EnquiryWithLines, business: Business): Email {
  const order = enquiry.type === "ORDER_LIST";
  const subject = order
    ? `Your order list to ${site.name} (#${enquiry.number})`
    : `We have your message (#${enquiry.number})`;
  const first = enquiry.name.split(/\s+/)[0];
  const intro = order
    ? `Thanks, ${first}. We have your order list and will be in touch with a quote.`
    : `Thanks, ${first}. We have your message and will get back to you soon.`;
  const outro = `If anything needs changing, reply to this email or call us on ${business.phone}.`;
  const rows = details(enquiry).filter(([label]) => label !== "Name");
  const lines = linesBlock(enquiry, business.gstNote);
  return {
    subject,
    text:
      `${intro}\n\n` +
      rows.map(([label, value]) => `${label}: ${value}`).join("\n") +
      (lines.text ? `\n\n${lines.text}` : "") +
      `\n\n${outro}\n\n${site.legalName}\n${business.phone}`,
    html:
      `<p>${escapeHtml(intro)}</p>${table(rows)}${lines.html}` +
      `<p>${escapeHtml(outro)}</p><p>${escapeHtml(site.legalName)}<br>${escapeHtml(business.phone)}</p>`,
  };
}

/** Sends both emails; never throws. */
/** Resolves whether the sender's copy really went out, so the page never claims one that did not. */
export async function sendEnquiryEmails(enquiry: EnquiryWithLines): Promise<{ copySent: boolean }> {
  const business = await getBusiness();
  // Alerts go to the shop's email in business details; FORM_TO_EMAIL, when
  // set on the server, overrides it (for testing, or a separate inbox).
  const shop = process.env.FORM_TO_EMAIL || business.email;
  try {
    await sendEmail({ to: shop, replyTo: enquiry.email, ...shopAlert(enquiry, business) });
  } catch (err) {
    console.error(`[enquiry #${enquiry.number}] shop alert failed`, err);
  }
  try {
    // Counts this enquiry too, so the fourth within the hour gets no copy.
    if ((await recentCopies(enquiry.email)) > COPIES_PER_HOUR) {
      console.warn(`[enquiry #${enquiry.number}] copy skipped: over ${COPIES_PER_HOUR} an hour to this address`);
      return { copySent: false };
    }
    return { copySent: await sendEmail({ to: enquiry.email, replyTo: business.email, ...senderCopy(enquiry, business) }) };
  } catch (err) {
    console.error(`[enquiry #${enquiry.number}] sender copy failed`, err);
    return { copySent: false };
  }
}
