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
 * call succeeds, so the site runs locally, in preview, and in production
 * before email is set up. Resolves true only when the email was really sent.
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
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email to ${to}] ${subject}\n${text}`);
    return false;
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
  return true;
}
