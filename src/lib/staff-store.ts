import { randomBytes } from "node:crypto";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * Staff accounts: list, add, remove. Kept free of request-bound imports so
 * the terminal command (scripts/add-staff.ts) can use it too; pages and
 * Server Actions reach it through lib/staff.ts, after requireStaff().
 */

/** Where emailed "set your password" links land. */
export const RESET_PASSWORD_PATH = "/admin/reset-password";

export async function listStaff() {
  return prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}

/**
 * Adds a staff member. They get an unguessable password nobody ever sees and
 * an emailed link to set their own, so no one ever types a password for
 * someone else. Public sign-up is off, so this goes through Better Auth's
 * internal adapter and its own password hashing.
 */
export async function addStaff({ name, email }: { name: string; email: string }): Promise<void> {
  const normalised = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalised } });
  if (existing) throw new StaffError(`${normalised} is already a staff member.`);

  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser(
    { name: name.trim(), email: normalised, emailVerified: true },
    // Provisioned by another staff member, not by self sign-up.
    { method: "admin" },
  );
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    // Better Auth keys the credential account by the user's own id.
    accountId: user.id,
    password: await ctx.password.hash(randomBytes(32).toString("base64url")),
  });
  await auth.api.requestPasswordReset({
    body: { email: normalised, redirectTo: RESET_PASSWORD_PATH },
  });
}

/**
 * Removes a staff member and signs them out everywhere (sessions and accounts
 * cascade). Nobody can remove themselves, and the last staff member cannot be
 * removed, so the admin is never left with no way in.
 */
export async function removeStaff(userId: string, actingUserId: string): Promise<void> {
  if (userId === actingUserId) throw new StaffError("You cannot remove yourself.");
  const count = await prisma.user.count();
  if (count <= 1) throw new StaffError("The last staff member cannot be removed.");
  await prisma.user.delete({ where: { id: userId } });
}

/** A refusal meant for the person using the admin, not a bug. */
export class StaffError extends Error {}
