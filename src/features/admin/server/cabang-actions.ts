"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

import {
  cabangSchema,
  kategoriSchema,
  slugify,
  type CabangInput,
  type KategoriInput,
} from "../schemas";

export type AdminFormState = { error?: string };

function isUniqueError(error: unknown) {
  return (error as { code?: string } | null)?.code === "P2002";
}

function formValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function redirectCabang(
  type: "pesan" | "error",
  message: string,
): never {
  redirect(`/admin/cabang?${type}=${encodeURIComponent(message)}`);
}

function revalidatePublik() {
  revalidatePath("/", "layout");
  revalidatePath("/pendaftaran");
  revalidatePath("/admin/cabang");
}

async function uniqueKategoriSlug(base: string, excludeId?: number) {
  let slug = base;
  let counter = 2;
  for (;;) {
    const found = await prisma.kategoriLomba.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!found) return slug;
    slug = `${base}-${counter++}`;
  }
}

async function uniqueCabangSlug(base: string, excludeId?: number) {
  let slug = base;
  let counter = 2;
  for (;;) {
    const found = await prisma.cabangLomba.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (!found) return slug;
    slug = `${base}-${counter++}`;
  }
}

// ---------------------------------------------------------------------------
// Kategori
// ---------------------------------------------------------------------------

export async function saveKategoriAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = kategoriSchema.safeParse({
    id: formData.get("id") || undefined,
    nama: formValue(formData, "nama"),
    slug: formValue(formData, "slug"),
    urutan: formData.get("urutan") ?? 0,
    aktif: formData.get("aktif") === "on",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid.",
    };
  }

  const data: KategoriInput = parsed.data;
  const slug = await uniqueKategoriSlug(
    data.slug || slugify(data.nama),
    data.id,
  );

  try {
    if (data.id) {
      await prisma.kategoriLomba.update({
        where: { id: data.id },
        data: {
          nama: data.nama,
          slug,
          urutan: data.urutan,
          aktif: data.aktif,
        },
      });
    } else {
      await prisma.kategoriLomba.create({
        data: {
          nama: data.nama,
          slug,
          urutan: data.urutan,
          aktif: data.aktif,
        },
      });
    }
  } catch (error) {
    if (isUniqueError(error)) {
      return { error: "Nama kategori sudah digunakan." };
    }
    throw error;
  }

  revalidatePublik();
  redirectCabang("pesan", "Kategori berhasil disimpan.");
}

export async function deleteKategoriAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    redirectCabang("error", "Kategori tidak valid.");
  }

  const jumlahCabang = await prisma.cabangLomba.count({
    where: { kategoriId: id },
  });
  if (jumlahCabang > 0) {
    redirectCabang(
      "error",
      `Kategori tidak bisa dihapus karena masih memiliki ${jumlahCabang} cabang. Hapus atau pindahkan cabang terlebih dahulu.`,
    );
  }

  try {
    await prisma.kategoriLomba.delete({ where: { id } });
  } catch {
    redirectCabang("error", "Kategori gagal dihapus.");
  }

  revalidatePublik();
  redirectCabang("pesan", "Kategori berhasil dihapus.");
}

// ---------------------------------------------------------------------------
// Cabang lomba
// ---------------------------------------------------------------------------

export async function saveCabangAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = cabangSchema.safeParse({
    id: formData.get("id") || undefined,
    kode: formValue(formData, "kode"),
    nama: formValue(formData, "nama"),
    slug: formValue(formData, "slug"),
    kategoriId: formData.get("kategoriId"),
    deskripsi: formValue(formData, "deskripsi"),
    kuota: formData.get("kuota"),
    urutan: formData.get("urutan") ?? 0,
    aktif: formData.get("aktif") === "on",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data cabang tidak valid.",
    };
  }

  const data: CabangInput = parsed.data;

  const kategori = await prisma.kategoriLomba.findUnique({
    where: { id: data.kategoriId },
    select: { id: true },
  });
  if (!kategori) {
    return { error: "Kategori yang dipilih tidak ditemukan." };
  }

  let terpakai = 0;
  if (data.id) {
    const existing = await prisma.cabangLomba.findUnique({
      where: { id: data.id },
      select: { terpakai: true },
    });
    if (!existing) return { error: "Cabang lomba tidak ditemukan." };
    terpakai = existing.terpakai;

    if (data.kuota < existing.terpakai) {
      return {
        error: `Kuota tidak boleh lebih kecil dari jumlah peserta terdaftar (${existing.terpakai}).`,
      };
    }
  }

  const slug = await uniqueCabangSlug(data.slug || slugify(data.nama), data.id);

  try {
    if (data.id) {
      await prisma.cabangLomba.update({
        where: { id: data.id },
        data: {
          kode: data.kode,
          nama: data.nama,
          slug,
          kategoriId: data.kategoriId,
          deskripsi: data.deskripsi,
          kuota: data.kuota,
          urutan: data.urutan,
          aktif: data.aktif,
        },
      });
    } else {
      await prisma.cabangLomba.create({
        data: {
          kode: data.kode,
          nama: data.nama,
          slug,
          kategoriId: data.kategoriId,
          deskripsi: data.deskripsi,
          kuota: data.kuota,
          terpakai,
          urutan: data.urutan,
          aktif: data.aktif,
        },
      });
    }
  } catch (error) {
    if (isUniqueError(error)) {
      return { error: "Kode atau slug cabang sudah digunakan." };
    }
    throw error;
  }

  revalidatePublik();
  redirectCabang("pesan", "Cabang lomba berhasil disimpan.");
}

export async function deleteCabangAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    redirectCabang("error", "Cabang lomba tidak valid.");
  }

  const jumlahPendaftar = await prisma.pendaftaran.count({
    where: { cabangId: id },
  });
  if (jumlahPendaftar > 0) {
    redirectCabang(
      "error",
      `Cabang tidak bisa dihapus karena sudah memiliki ${jumlahPendaftar} pendaftar. Gunakan tombol Nonaktifkan agar data tetap aman.`,
    );
  }

  try {
    await prisma.cabangLomba.delete({ where: { id } });
  } catch {
    redirectCabang("error", "Cabang lomba gagal dihapus.");
  }

  revalidatePublik();
  redirectCabang("pesan", "Cabang lomba berhasil dihapus.");
}

export async function toggleCabangAktifAction(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    redirectCabang("error", "Cabang lomba tidak valid.");
  }

  const cabang = await prisma.cabangLomba.findUnique({
    where: { id },
    select: { aktif: true },
  });
  if (!cabang) redirectCabang("error", "Cabang lomba tidak ditemukan.");

  await prisma.cabangLomba.update({
    where: { id },
    data: { aktif: !cabang.aktif },
  });

  revalidatePublik();
  redirectCabang(
    "pesan",
    cabang.aktif
      ? "Cabang lomba dinonaktifkan."
      : "Cabang lomba diaktifkan kembali.",
  );
}
