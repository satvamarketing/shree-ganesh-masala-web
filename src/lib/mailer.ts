import { Resend } from "resend";
import { site } from "@/data/site";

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
