// Adds a staff member from the terminal; used to create the very first one.
//
//   npm run staff:add -- --name "Owner Name" --email owner@example.com
//
// They are emailed a link to set their own password. Without RESEND_API_KEY
// (local development) the email, link included, is printed here instead.
// Everyone after the first is added from Admin → Staff.
import { addStaff } from "@/lib/staff-store";
import { prisma } from "@/lib/db";

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function main() {
  const name = arg("--name");
  const email = arg("--email");
  if (!name || !email) {
    console.error('Usage: npm run staff:add -- --name "Full Name" --email person@example.com');
    process.exitCode = 1;
    return;
  }
  await addStaff({ name, email });
  console.log(`Added ${name} <${email}>. They have been sent a link to set their password.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
