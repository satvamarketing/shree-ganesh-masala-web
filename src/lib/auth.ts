import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import { escapeHtml, sendEmail } from "@/lib/mailer";

/**
 * Staff logins for /admin (spec: Authentication).
 *
 * Named email + password accounts, all with equal rights. There is no public
 * sign-up: staff are created by another staff member (see lib/staff.ts) and
 * set their own password from an emailed link. Rate limiting is stored in the
 * database, because an in-memory limit resets with every new server instance.
 */
export const auth = betterAuth({
  appName: "Shree Ganesh admin",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 10,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Set your Shree Ganesh admin password",
        text: `Hello ${user.name},\n\nUse this link to set your password for the Shree Ganesh website admin:\n${url}\n\nThe link works for one hour. If you did not expect this, ignore this email.`,
        html: `<p>Hello ${escapeHtml(user.name)},</p><p><a href="${escapeHtml(url)}">Set your password</a> for the Shree Ganesh website admin.</p><p>The link works for one hour. If you did not expect this, ignore this email.</p>`,
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 14, // two weeks
    updateAge: 60 * 60 * 24, // refreshed once a day while in use
  },
  rateLimit: {
    enabled: true,
    storage: "database",
  },
  plugins: [nextCookies()],
});
