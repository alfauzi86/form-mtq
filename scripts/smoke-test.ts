/**
 * Uji alur pendaftaran end-to-end terhadap server yang sedang berjalan.
 * Jalankan server lebih dulu (`npm run dev` atau `npm run start`), lalu:
 *   npm run test:smoke
 *
 * Data uji akan dihapus kembali di akhir proses.
 */
import { randomUUID } from "node:crypto";

import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const { prisma } = await import("../src/lib/db");
const { signFormToken } = await import("../src/lib/form-token");
const { hashNik } = await import("../src/lib/crypto");
const { kegiatan } = await import("../src/config/kegiatan");

const WEB = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

type Payload = Record<string, unknown>;

let failed = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}`, detail ?? "");
  }
}

async function post(payload: Payload) {
  const response = await fetch(`${WEB}/api/pendaftaran`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: WEB },
    body: JSON.stringify(payload),
  });
  const json = (await response.json().catch(() => null)) as
    | (Payload & { ok?: boolean; message?: string; code?: string; token?: string })
    | null;
  return { response, json };
}

function payload(nik: string, cabangId: number, key = randomUUID()): Payload {
  return {
    nama: "Peserta Uji Coba",
    nik,
    jenisKelamin: "L",
    tempatLahir: "Kediri",
    tanggalLahir: "1990-01-01",
    noHp: "081234567890",
    email: "uji@example.com",
    alamat: "Jl. Pengujian No. 1, RT 01/RW 01",
    kecamatanKode: "35.06.01",
    desaNama: "Bulu",
    sekolah: "MA Uji Coba",
    cabangId,
    persetujuan: true,
    website: "",
    formToken: signFormToken(Date.now() - 5_000),
    idempotencyKey: key,
    turnstileToken: "XXXX.DUMMY.TOKEN.XXXX",
  };
}

const nikA = "3506010101900001";
const nikB = "3506010202900002";

async function main() {
  const cabang = await prisma.cabangLomba.findMany({
    orderBy: { urutan: "asc" },
    take: 2,
  });
  if (cabang.length < 2) throw new Error("Seed cabang lomba belum dijalankan");

  const [utama, kedua] = cabang;
  const key = randomUUID();

  try {
    console.log("\n[1] Submit pendaftaran valid");
    const first = await post(payload(nikA, utama.id, key));
    check("status 201", first.response.status === 201, first.json);
    check("ok = true", first.json?.ok === true, first.json);
    check(
      `kode berformat MTQ-${kegiatan.tahun}-xxxxxx`,
      typeof first.json?.kode === "string" &&
        new RegExp(`^MTQ-${kegiatan.tahun}-\\d{6}$`).test(first.json.kode),
      first.json?.kode,
    );
    const token = first.json?.token as string | undefined;
    check("token akses diterima", Boolean(token));

    console.log("\n[2] Kirim ulang dengan idempotency key sama (anti dobel)");
    const retry = await post(payload(nikA, utama.id, key));
    check("tetap 201", retry.response.status === 201, retry.json);
    check("token sama (tidak membuat data baru)", retry.json?.token === token);
    const countNikA = await prisma.pendaftaran.count({
      where: { nikHash: hashNik(nikA) },
    });
    check("hanya ada 1 baris di database", countNikA === 1, countNikA);

    console.log("\n[3] NIK sama ke cabang lain harus ditolak");
    const duplicate = await post(payload(nikA, kedua.id));
    check("status 409", duplicate.response.status === 409, duplicate.json);
    check(
      "kode NIK_TERDAFTAR",
      duplicate.json?.code === "NIK_TERDAFTAR",
      duplicate.json,
    );

    console.log("\n[4] Halaman sukses & PDF");
    const sukses = await fetch(`${WEB}/pendaftaran/sukses/${token}`);
    const html = await sukses.text();
    check("halaman sukses 200", sukses.status === 200);
    check("menampilkan kode pendaftaran", html.includes(String(first.json?.kode)));

    const pdf = await fetch(`${WEB}/api/pendaftaran/${token}/pdf`);
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    check("PDF 200", pdf.status === 200);
    check(
      "content-type PDF",
      pdf.headers.get("content-type")?.includes("application/pdf") ?? false,
    );
    check("file PDF valid", bytes.length > 5_000 && bytes[0] === 0x25);
    check(
      "token tidak valid -> 404",
      (await fetch(`${WEB}/pendaftaran/sukses/token-palsu-yang-tidak-ada`)).status ===
        404,
    );

    console.log("\n[5] Kuota penuh harus ditolak");
    await prisma.cabangLomba.update({
      where: { id: kedua.id },
      data: { terpakai: kedua.kuota },
    });
    const penuh = await post(payload(nikB, kedua.id));
    check("status 409", penuh.response.status === 409, penuh.json);
    check("kode KUOTA_PENUH", penuh.json?.code === "KUOTA_PENUH", penuh.json);
  } finally {
    console.log("\n[6] Membersihkan data uji");
    await prisma.pendaftaran.deleteMany({
      where: { nikHash: { in: [hashNik(nikA), hashNik(nikB)] } },
    });
    // Kembalikan counter kuota ke kondisi sebelum pengujian.
    for (const item of cabang) {
      await prisma.cabangLomba.update({
        where: { id: item.id },
        data: { terpakai: item.terpakai },
      });
    }
    console.log("  ✓ selesai");
  }
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}

if (failed > 0) {
  console.error(`\n${failed} pemeriksaan gagal.`);
  process.exit(1);
}
console.log("\nSemua pemeriksaan lulus.");
