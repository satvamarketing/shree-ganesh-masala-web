// Prisma 7 configuration. Secrets live in .env.local (gitignored), which
// Next.js also reads; .env is a fallback for tools that expect it.
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });
config();

/**
 * Neon's free plan pauses the database when idle, and waking it from a build
 * machine far from Sydney took ~3 s; Prisma's default connect timeout is 5 s.
 * Allow 30 s so a cold start cannot fail a deploy's `migrate deploy`.
 */
function withConnectTimeout(url: string | undefined): string | undefined {
  if (!url || /[?&]connect_timeout=/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}connect_timeout=30`;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // The CLI (migrations, seed) needs a direct connection; Neon on Vercel
    // provides one as DATABASE_URL_UNPOOLED. The app itself uses the pooled
    // DATABASE_URL (lib/db.ts). Locally only DATABASE_URL is set.
    url: withConnectTimeout(process.env["DATABASE_URL_UNPOOLED"] || process.env["DATABASE_URL"]),
  },
});
