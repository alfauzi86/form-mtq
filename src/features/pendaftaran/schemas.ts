import { z } from "zod";

import { kecamatanList } from "./data/wilayah";

const NIK_PATTERN = /^\d{16}$/;
const NO_HP_PATTERN = /^(?:\+62|62|0)8[1-9][0-9]{6,11}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TANGGAL_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const kecamatanKodeSet = new Set(kecamatanList.map((item) => item.kode));

/**
 * Validasi bagian tanggal lahir pada NIK (dd mm yy). Untuk perempuan,
 * tanggal pada NIK ditambah 40 sehingga perlu dikurangi dulu.
 */
export function isNikTanggalValid(nik: string) {
  if (!NIK_PATTERN.test(nik)) return false;
  let day = Number(nik.slice(6, 8));
  const month = Number(nik.slice(8, 10));
  const yy = Number(nik.slice(10, 12));

  if (day > 40) day -= 40;
  if (day < 1 || day > 31 || month < 1 || month > 12) return false;

  const currentYear = new Date().getFullYear();
  const year = 2000 + yy > currentYear ? 1900 + yy : 2000 + yy;
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isTanggalLahirValid(value: string) {
  if (!TANGGAL_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return false;
  const year = date.getUTCFullYear();
  const now = new Date();
  return year >= 1900 && date.getTime() <= now.getTime();
}

export const pendaftaranSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter")
    .max(100, "Nama lengkap maksimal 100 karakter"),
  nik: z
    .string()
    .trim()
    .regex(NIK_PATTERN, "NIK harus 16 digit angka")
    .refine(isNikTanggalValid, "NIK tidak valid (tanggal lahir pada NIK tidak sesuai)"),
  jenisKelamin: z.enum(["L", "P"], {
    message: "Pilih jenis kelamin",
  }),
  tempatLahir: z
    .string()
    .trim()
    .min(3, "Tempat lahir minimal 3 karakter")
    .max(80, "Tempat lahir maksimal 80 karakter"),
  tanggalLahir: z
    .string()
    .trim()
    .refine(isTanggalLahirValid, "Tanggal lahir tidak valid"),
  noHp: z
    .string()
    .trim()
    .regex(NO_HP_PATTERN, "Nomor HP tidak valid, contoh: 081234567890"),
  email: z
    .string()
    .trim()
    .max(120, "Email maksimal 120 karakter")
    .refine(
      (value) => value === "" || EMAIL_PATTERN.test(value),
      "Format email tidak valid",
    )
    .optional(),
  alamat: z
    .string()
    .trim()
    .min(10, "Alamat minimal 10 karakter")
    .max(300, "Alamat maksimal 300 karakter"),
  kecamatanKode: z
    .string()
    .trim()
    .refine(
      (value) => kecamatanKodeSet.has(value),
      "Pilih kecamatan yang tersedia",
    ),
  desaNama: z
    .string()
    .trim()
    .min(2, "Desa/kelurahan minimal 2 karakter")
    .max(80, "Desa/kelurahan maksimal 80 karakter"),
  sekolah: z
    .string()
    .trim()
    .max(120, "Nama sekolah/instansi maksimal 120 karakter")
    .optional(),
  cabangId: z
    .number()
    .int("Pilih cabang lomba")
    .positive("Pilih cabang lomba"),
  persetujuan: z.boolean().refine((value) => value === true, {
    message: "Anda harus menyetujui pernyataan sebelum mendaftar",
  }),
  // Honeypot: harus kosong. Diisi hanya oleh bot.
  website: z.string().max(0, "Permintaan tidak valid").optional(),
});

/** Data peserta yang divalidasi di form (client) maupun server. */
export type PendaftaranInput = z.infer<typeof pendaftaranSchema>;

/** Payload lengkap yang dikirim ke API. */
export const submissionSchema = pendaftaranSchema.extend({
  formToken: z.string().min(1, "Sesi form tidak valid, muat ulang halaman"),
  idempotencyKey: z.uuid("Kunci idempotensi tidak valid"),
  turnstileToken: z
    .string()
    .min(1, "Selesaikan verifikasi captcha")
    .max(2048, "Token captcha tidak valid"),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;

export const jenisKelaminLabel: Record<"L" | "P", string> = {
  L: "Laki-laki",
  P: "Perempuan",
};

/** Samakan format nomor HP ke 08xxxxxxxxxx. */
export function normalizeNoHp(value: string) {
  let digits = value.replace(/[\s-]/g, "");
  if (digits.startsWith("+62")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("62")) digits = `0${digits.slice(2)}`;
  return digits;
}
