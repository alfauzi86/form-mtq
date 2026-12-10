import { z } from "zod";

const kodePattern = /^[A-Z0-9]{2,8}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const kategoriSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  nama: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter")
    .max(80, "Nama kategori maksimal 80 karakter"),
  slug: z
    .string()
    .trim()
    .max(80)
    .refine((value) => value === "" || slugPattern.test(value), {
      message: "Slug hanya boleh huruf kecil, angka, dan tanda hubung",
    }),
  urutan: z.coerce
    .number()
    .int("Urutan harus bilangan bulat")
    .min(0, "Urutan minimal 0")
    .max(999, "Urutan maksimal 999"),
  aktif: z.boolean(),
});

export const cabangSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  kode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(kodePattern, "Kode 2–8 karakter, huruf kapital/angka"),
  nama: z
    .string()
    .trim()
    .min(3, "Nama cabang minimal 3 karakter")
    .max(120, "Nama cabang maksimal 120 karakter"),
  slug: z
    .string()
    .trim()
    .max(120)
    .refine((value) => value === "" || slugPattern.test(value), {
      message: "Slug hanya boleh huruf kecil, angka, dan tanda hubung",
    }),
  kategoriId: z.coerce
    .number()
    .int()
    .positive("Pilih kategori lomba"),
  deskripsi: z
    .string()
    .trim()
    .min(5, "Deskripsi minimal 5 karakter")
    .max(600, "Deskripsi maksimal 600 karakter"),
  kuota: z.coerce
    .number()
    .int("Kuota harus bilangan bulat")
    .min(0, "Kuota minimal 0")
    .max(100_000, "Kuota maksimal 100.000"),
  urutan: z.coerce
    .number()
    .int("Urutan harus bilangan bulat")
    .min(0, "Urutan minimal 0")
    .max(999, "Urutan maksimal 999"),
  aktif: z.boolean(),
});

export type KategoriInput = z.infer<typeof kategoriSchema>;
export type CabangInput = z.infer<typeof cabangSchema>;

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return slug || "lomba";
}
