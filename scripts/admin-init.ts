/**
 * Membuat / memperbarui satu-satunya akun admin.
 *
 * Pemakaian:
 *   npm run admin:init
 *
 * Env yang dibaca: ADMIN_USERNAME, ADMIN_PASSWORD.
 * Password hanya dipakai di sini dan disimpan sebagai hash scrypt.
 * Untuk produksi, jalankan dengan env Turso aktif agar akun masuk ke database
 * yang sama dengan aplikasi.
 */
import { config } from "dotenv";

import { hashPassword } from "../src/lib/password";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const { prisma } = await import("../src/lib/db");

const username = process.env.ADMIN_USERNAME?.trim();
const password = process.env.ADMIN_PASSWORD;

if (!username || username.length < 3) {
  console.error("ADMIN_USERNAME wajib diisi (minimal 3 karakter).");
  process.exit(1);
}

if (!password || password.length < 10) {
  console.error("ADMIN_PASSWORD wajib diisi (minimal 10 karakter).");
  process.exit(1);
}

const passwordHash = await hashPassword(password);

const existing = await prisma.admin.findFirst({
  orderBy: { id: "asc" },
  select: { id: true },
});

if (existing) {
  await prisma.admin.update({
    where: { id: existing.id },
    data: {
      username,
      passwordHash,
      passwordUpdatedAt: new Date(),
    },
  });
  // Pastikan hanya ada satu akun.
  await prisma.admin.deleteMany({ where: { id: { not: existing.id } } });
  console.log(`Akun admin diperbarui: ${username}`);
} else {
  await prisma.admin.create({
    data: { username, passwordHash },
  });
  console.log(`Akun admin dibuat: ${username}`);
}

console.log("Silakan login di /admin/login.");
await prisma.$disconnect();
