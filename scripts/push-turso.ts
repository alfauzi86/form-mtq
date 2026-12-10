/**
 * Menerapkan migrasi Prisma ke database Turso (produksi).
 *
 * Pemakaian:
 *   npm run db:push:turso
 *
 * Env yang dibaca:
 *   DATABASE_URL     = libsql://<db>-<org>.turso.io
 *   TURSO_AUTH_TOKEN = token akses Turso
 *
 * aman dijalankan berulang: migrasi yang sudah diterapkan dicatat di tabel
 * "_app_migrations" sehingga tidak dieksekusi dua kali.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { createClient } from "@libsql/client";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const url = process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || url.startsWith("file:")) {
  console.error(
    "DATABASE_URL harus berupa libsql://... (database Turso), bukan file lokal.",
  );
  process.exit(1);
}

const client = createClient({ url, authToken });

const migrationsDir = path.join(process.cwd(), "prisma", "migrations");

try {
  const entries = (await readdir(migrationsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (entries.length === 0) {
    console.error("Tidak ada folder migrasi di prisma/migrations.");
    process.exit(1);
  }

  await client.execute(
    `CREATE TABLE IF NOT EXISTS "_app_migrations" (
       "name" TEXT NOT NULL PRIMARY KEY,
       "applied_at" TEXT NOT NULL
     )`,
  );

  const appliedRows = await client.execute(
    `SELECT "name" FROM "_app_migrations"`,
  );
  const applied = new Set(appliedRows.rows.map((row) => String(row.name)));

  for (const name of entries) {
    if (applied.has(name)) {
      console.log(`= ${name} (sudah diterapkan)`);
      continue;
    }

    const sql = await readFile(
      path.join(migrationsDir, name, "migration.sql"),
      "utf8",
    );

    console.log(`+ menerapkan ${name}...`);
    await client.executeMultiple(sql);
    await client.execute({
      sql: `INSERT INTO "_app_migrations" ("name", "applied_at") VALUES (?, ?)`,
      args: [name, new Date().toISOString()],
    });
  }

  console.log("\nSkema Turso sudah terbaru.");
} catch (error) {
  console.error("Gagal menerapkan migrasi ke Turso:", error);
  process.exitCode = 1;
} finally {
  client.close();
}
