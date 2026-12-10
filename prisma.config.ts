import { config as loadEnv } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Muat .env.local lebih dulu (dipakai Next.js), lalu .env sebagai cadangan.
loadEnv({ path: ".env.local", quiet: true });
loadEnv({ path: ".env", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx scripts/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
