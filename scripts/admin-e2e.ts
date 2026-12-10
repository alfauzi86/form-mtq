/**
 * Uji E2E panel admin memakai Chrome yang terpasang.
 * Pastikan server sudah berjalan (`npm run start`), lalu: npm run test:admin
 *
 * Script ini membuat data sementara lalu menghapusnya kembali.
 */
import { randomBytes, randomUUID } from "node:crypto";

import { config } from "dotenv";
import { chromium } from "playwright-core";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const { prisma } = await import("../src/lib/db");
const { IDENTITAS_SITUS_KEY, KONTEN_LANDING_KEY } = await import(
  "../src/lib/konten"
);

const WEB = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const USERNAME = process.env.ADMIN_USERNAME ?? "";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "";

const KATEGORI_NAMA = "Kategori Uji E2E";
const CABANG_KODE = "E2E";
const CABANG_NAMA = "Cabang Uji E2E";
const PESERTA_NAMA = "Peserta Uji Admin E2E";
const KODE_PENDAFTARAN = `E2E-${Date.now()}`;
const TEKS_KONTEN = `Teks uji admin ${Date.now()}`;

let failed = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}`, detail ?? "");
  }
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
});
const page = await context.newPage();
page.on("dialog", (dialog) => dialog.accept());

const pengaturanSnapshot = await prisma.pengaturan.findMany({
  where: { key: { in: [KONTEN_LANDING_KEY, IDENTITAS_SITUS_KEY] } },
});

const cabangUntukPeserta = await prisma.cabangLomba.findFirst({
  orderBy: { urutan: "asc" },
  select: { id: true, terpakai: true },
});

if (!cabangUntukPeserta) throw new Error("Seed cabang belum dijalankan.");
if (!USERNAME || !PASSWORD) {
  throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD tidak ditemukan di env.");
}

try {
  console.log("\n[1] Proteksi akses admin");
  await page.goto(`${WEB}/admin`, { waitUntil: "load" });
  check("belum login -> halaman login", page.url().includes("/admin/login"));

  const anon = await browser.newContext();
  const anonExport = await anon.request.get(`${WEB}/api/admin/export`);
  check("ekspor tanpa login -> 401", anonExport.status() === 401);
  await anon.close();

  console.log("\n[2] Login");
  await page.fill("#username", USERNAME);
  await page.fill("#password", "password-yang-salah");
  await page.getByRole("button", { name: /Masuk ke Dashboard/i }).click();
  await page.waitForSelector("text=Username atau password salah.", {
    timeout: 15_000,
  });
  check("password salah ditolak", true);

  await page.fill("#password", PASSWORD);
  await page.getByRole("button", { name: /Masuk ke Dashboard/i }).click();
  await page.waitForURL(/\/admin$/, { timeout: 20_000 });
  check("login benar -> dashboard", page.url().endsWith("/admin"));
  check(
    "dashboard menampilkan kartu statistik",
    await page.getByText("Total pendaftar", { exact: true }).isVisible(),
  );

  console.log("\n[3] Tambah kategori & cabang");
  await page.goto(`${WEB}/admin/cabang/kategori/baru`, { waitUntil: "load" });
  await page.fill("#nama", KATEGORI_NAMA);
  await page.getByRole("button", { name: /Tambah Kategori/i }).click();
  await page.waitForURL(/\/admin\/cabang\?pesan=/, { timeout: 20_000 });
  check("kategori baru tersimpan", true);

  const kategori = await prisma.kategoriLomba.findFirst({
    where: { nama: KATEGORI_NAMA },
    select: { id: true },
  });
  check("kategori ada di database", Boolean(kategori));

  await page.goto(`${WEB}/admin/cabang/baru`, { waitUntil: "load" });
  await page.fill("#kode", CABANG_KODE);
  await page.fill("#nama", CABANG_NAMA);
  await page.selectOption("#kategoriId", String(kategori?.id));
  await page.fill("#deskripsi", "Cabang lomba untuk pengujian otomatis.");
  await page.fill("#kuota", "5");
  await page.getByRole("button", { name: /Tambah Cabang/i }).click();
  await page.waitForURL(/\/admin\/cabang\?pesan=/, { timeout: 20_000 });
  check("cabang baru tersimpan", true);

  const cabang = await prisma.cabangLomba.findFirst({
    where: { kode: CABANG_KODE },
    select: { id: true, kuota: true },
  });
  check("cabang ada di database", cabang?.kuota === 5);

  console.log("\n[4] Edit kuota cabang");
  await page.goto(`${WEB}/admin/cabang/${cabang?.id}`, { waitUntil: "load" });
  await page.fill("#kuota", "8");
  await page.getByRole("button", { name: /Simpan Perubahan/i }).click();
  await page.waitForURL(/\/admin\/cabang\?pesan=/, { timeout: 20_000 });
  const cabangSetelah = await prisma.cabangLomba.findUnique({
    where: { id: cabang?.id },
    select: { kuota: true },
  });
  check("kuota berubah menjadi 8", cabangSetelah?.kuota === 8);

  console.log("\n[5] Ubah konten landing");
  await page.goto(`${WEB}/admin/konten`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  const catatanInput = page
    .locator("label", { hasText: "Catatan di bawah tombol" })
    .locator("..")
    .locator("input");
  await catatanInput.fill(TEKS_KONTEN);
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await page.waitForSelector("text=Konten landing berhasil disimpan", {
    timeout: 20_000,
  });

  const landing = await context.newPage();
  await landing.goto(WEB, { waitUntil: "load" });
  const htmlLanding = await landing.content();
  check("landing menampilkan teks baru", htmlLanding.includes(TEKS_KONTEN));
  await landing.close();

  console.log("\n[6] Kelola pendaftar & daftar ulang");
  await prisma.pendaftaran.create({
    data: {
      kode: KODE_PENDAFTARAN,
      token: randomBytes(24).toString("base64url"),
      idempotencyKey: randomUUID(),
      nikHash: randomUUID(),
      nikEnc: "uji",
      nikMasked: "3506********0001",
      nama: PESERTA_NAMA,
      jenisKelamin: "L",
      tempatLahir: "Kediri",
      tanggalLahir: new Date("1990-01-01T00:00:00Z"),
      noHp: "081234567890",
      alamat: "Jl. Pengujian Admin No. 1",
      kecamatanKode: "35.06.01",
      kecamatanNama: "Kediri",
      desaNama: "Bulu",
      cabangId: cabangUntukPeserta.id,
    },
  });
  await prisma.cabangLomba.update({
    where: { id: cabangUntukPeserta.id },
    data: { terpakai: { increment: 1 } },
  });

  await page.goto(`${WEB}/admin/pendaftar?q=${KODE_PENDAFTARAN}`, {
    waitUntil: "load",
  });
  check(
    "pencarian menemukan pendaftar",
    await page.getByText(PESERTA_NAMA, { exact: true }).first().isVisible(),
  );

  await page
    .getByRole("link", { name: PESERTA_NAMA, exact: true })
    .first()
    .click();
  await page.waitForURL(/\/admin\/pendaftar\/\d+/, { timeout: 20_000 });
  await page.getByRole("button", { name: /Tandai daftar ulang/i }).click();
  await page.waitForURL(/pesan=/, { timeout: 20_000 });

  const setelahDaftarUlang = await prisma.pendaftaran.findFirst({
    where: { kode: KODE_PENDAFTARAN },
    select: { id: true, daftarUlang: true, daftarUlangAt: true },
  });
  check(
    "status daftar ulang tersimpan",
    setelahDaftarUlang?.daftarUlang === true &&
      Boolean(setelahDaftarUlang.daftarUlangAt),
  );

  await page.selectOption('select[name="status"]', "TERVERIFIKASI");
  await page.getByRole("button", { name: /Simpan status/i }).click();
  await page.waitForURL(
    (url) =>
      url.searchParams.get("pesan") === "Status verifikasi diperbarui.",
    { timeout: 20_000 },
  );
  const setelahStatus = await prisma.pendaftaran.findFirst({
    where: { kode: KODE_PENDAFTARAN },
    select: { status: true },
  });
  check("status verifikasi berubah", setelahStatus?.status === "TERVERIFIKASI");

  console.log("\n[7] Filter & ekspor CSV");
  await page.goto(`${WEB}/admin/pendaftar?daftarUlang=sudah`, {
    waitUntil: "load",
  });
  check(
    "filter daftar ulang bekerja",
    await page.getByText(PESERTA_NAMA, { exact: true }).first().isVisible(),
  );

  const csv = await context.request.get(`${WEB}/api/admin/export`);
  const csvBody = await csv.text();
  check("ekspor CSV 200", csv.status() === 200, csv.status());
  check("CSV memuat data uji", csvBody.includes(KODE_PENDAFTARAN));

  console.log("\n[8] Hapus cabang & kategori");
  await page.goto(`${WEB}/admin/cabang`, { waitUntil: "load" });
  const barisCabang = page.locator("tr", { hasText: CABANG_NAMA });
  await barisCabang.getByRole("button").last().click();
  await page.waitForURL(/\/admin\/cabang\?pesan=/, { timeout: 20_000 });
  check(
    "cabang tanpa pendaftar terhapus",
    (await prisma.cabangLomba.findFirst({ where: { kode: CABANG_KODE } })) ===
      null,
  );

  const kartuKategori = page.locator("div.rounded-xl.border", {
    hasText: KATEGORI_NAMA,
  });
  await kartuKategori.getByRole("button", { name: /Hapus/i }).click();
  await page.waitForURL(
    (url) =>
      url.searchParams.get("pesan") === "Kategori berhasil dihapus.",
    { timeout: 20_000 },
  );
  check(
    "kategori kosong terhapus",
    (await prisma.kategoriLomba.findFirst({ where: { nama: KATEGORI_NAMA } })) ===
      null,
  );

  console.log("\n[9] Halaman akun & logout");
  await page.goto(`${WEB}/admin/akun`, { waitUntil: "load" });
  check(
    "halaman ganti password terbuka",
    await page.getByText("Ganti password", { exact: true }).isVisible(),
  );

  await page.getByRole("button", { name: /Keluar/i }).click();
  await page.waitForURL(/\/admin\/login/, { timeout: 20_000 });
  await page.goto(`${WEB}/admin`, { waitUntil: "load" });
  check(
    "setelah logout admin kembali ke login",
    page.url().includes("/admin/login"),
  );
} finally {
  console.log("\n[10] Membersihkan data uji");
  await prisma.pendaftaran.deleteMany({ where: { kode: KODE_PENDAFTARAN } });
  await prisma.cabangLomba.deleteMany({ where: { kode: CABANG_KODE } });
  await prisma.kategoriLomba.deleteMany({ where: { nama: KATEGORI_NAMA } });

  await prisma.cabangLomba.update({
    where: { id: cabangUntukPeserta.id },
    data: { terpakai: cabangUntukPeserta.terpakai },
  });

  await prisma.pengaturan.deleteMany({
    where: { key: { in: [KONTEN_LANDING_KEY, IDENTITAS_SITUS_KEY] } },
  });
  for (const row of pengaturanSnapshot) {
    await prisma.pengaturan.create({
      data: { key: row.key, value: row.value },
    });
  }

  await prisma.$disconnect();
  await browser.close();
  console.log("  ✓ selesai");
}

if (failed > 0) {
  console.error(`\n${failed} pemeriksaan gagal.`);
  process.exit(1);
}
console.log("\nSemua pemeriksaan admin lulus.");
