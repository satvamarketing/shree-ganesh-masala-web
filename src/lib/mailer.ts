import { Resend } from "resend";
import { site } from "@/data/site";

const TO = process.env.FORM_TO_EMAIL ?? site.email;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FROM = `${site.name} website <website@shreeganesh.com.au>`;

/**
 * Sends one email. With RESEND_API_KEY unset the message is logged and the
 * call succeeds, so the site runs locally and in preview without secrets.
 */
export async function sendEmail({
  to,
  subject,
  text,
  html,
  replyTo,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email to ${to}] ${subject}\n${text}`);
    return;
  }
  const { error } = await new Resend(key).emails.send({
    from: FROM,
    to: [to],
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
  if (error) throw new Error(error.message);
}

/** A website form submission, emailed to the shop as a label/value table. */
export async function sendFormEmail({
  subject,
  lines,
}: {
  subject: string;
  lines: [string, string][];
}): Promise<void> {
  const text = lines
    .map(([label, value]) => `${label}: ${value || "not provided"}`)
    .join("\n");

  const html =
    `<h2>${escapeHtml(subject)}</h2><table cellpadding="6">` +
    lines
      .map(
        ([label, value]) =>
          `<tr><td><strong>${escapeHtml(label)}</strong></td>` +
          `<td>${escapeHtml(value) || "not provided"}</td></tr>`,
      )
      .join("") +
    `</table>`;

  const replyTo = lines.find(([label]) => label === "Email")?.[1];
  await sendEmail({ to: TO, subject, text, html, replyTo });
}
