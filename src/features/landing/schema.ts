import { z } from "zod";

const teks = (max = 500, min = 1) =>
  z.string().trim().min(min, "Wajib diisi").max(max, `Maksimal ${max} karakter`);

const daftar = (max: number, min = 1) =>
  z.array(teks(500)).min(min, "Minimal satu item").max(max);

export const landingContentSchema = z.object({
  hero: z.object({
    badge: teks(120),
    judul: teks(120),
    judulAksen: teks(120),
    deskripsi: teks(600),
    ctaUtama: teks(60),
    ctaSekunder: teks(60),
    catatan: teks(160),
  }),
  statistik: z.object({
    cabang: teks(60),
    kuota: teks(60),
    sisa: teks(60),
    wilayah: teks(60),
  }),
  tentang: z.object({
    eyebrow: teks(80),
    judul: teks(160),
    paragraf: z.array(teks(2000)).min(1, "Minimal satu paragraf").max(10),
    keunggulan: z
      .array(
        z.object({
          judul: teks(120),
          deskripsi: teks(400),
        }),
      )
      .min(1, "Minimal satu keunggulan")
      .max(8),
  }),
  cabang: z.object({
    eyebrow: teks(80),
    judul: teks(160),
    deskripsi: teks(500),
  }),
  jadwal: z.object({
    eyebrow: teks(80),
    judul: teks(160),
    deskripsi: teks(500),
    items: z
      .array(
        z.object({
          tanggal: teks(120),
          judul: teks(160),
          deskripsi: teks(600),
        }),
      )
      .min(1, "Minimal satu jadwal")
      .max(12),
  }),
  syarat: z.object({
    eyebrow: teks(80),
    judul: teks(160),
    items: daftar(30),
  }),
  faq: z.object({
    eyebrow: teks(80),
    judul: teks(160),
    items: z
      .array(
        z.object({
          tanya: teks(300),
          jawab: teks(2000),
        }),
      )
      .min(1, "Minimal satu FAQ")
      .max(20),
  }),
  cta: z.object({
    judul: teks(160),
    deskripsi: teks(500),
    tombol: teks(60),
  }),
});

export type LandingContent = z.infer<typeof landingContentSchema>;

export const identitasSitusSchema = z.object({
  nama: teks(100),
  deskripsi: teks(500),
  kontak: z.object({
    telepon: teks(40),
    whatsapp: teks(40),
    email: z.email("Format email tidak valid"),
    jamLayanan: teks(120),
    alamat: teks(300),
  }),
  sosial: z.object({
    instagram: teks(300),
    facebook: teks(300),
    youtube: teks(300),
  }),
});

export type IdentitasSitus = z.infer<typeof identitasSitusSchema>;
