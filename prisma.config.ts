// Prisma 7 configuration. Secrets live in .env.local (gitignored), which
// Next.js also reads; .env is a fallback for tools that expect it.
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });
config();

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
    url: process.env["DATABASE_URL_UNPOOLED"] || process.env["DATABASE_URL"],
  },
});
