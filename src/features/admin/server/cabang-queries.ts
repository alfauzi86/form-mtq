import { prisma } from "@/lib/db";

export type AdminKategori = {
  id: number;
  nama: string;
  slug: string;
  urutan: number;
  aktif: boolean;
  jumlahCabang: number;
  totalKuota: number;
  totalTerpakai: number;
};

export type AdminCabang = {
  id: number;
  kode: string;
  nama: string;
  slug: string;
  kategoriId: number;
  kategoriNama: string;
  deskripsi: string;
  kuota: number;
  terpakai: number;
  sisa: number;
  urutan: number;
  aktif: boolean;
  jumlahPendaftar: number;
};

export async function getAdminCabangData() {
  const [kategoriRows, cabangRows] = await Promise.all([
    prisma.kategoriLomba.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: {
        id: true,
        nama: true,
        slug: true,
        urutan: true,
        aktif: true,
        cabang: { select: { kuota: true, terpakai: true } },
      },
    }),
    prisma.cabangLomba.findMany({
      orderBy: [
        { kategori: { urutan: "asc" } },
        { urutan: "asc" },
        { nama: "asc" },
      ],
      select: {
        id: true,
        kode: true,
        nama: true,
        slug: true,
        kategoriId: true,
        deskripsi: true,
        kuota: true,
        terpakai: true,
        urutan: true,
        aktif: true,
        kategori: { select: { nama: true } },
        _count: { select: { pendaftaran: true } },
      },
    }),
  ]);

  const kategori: AdminKategori[] = kategoriRows.map((row) => ({
    id: row.id,
    nama: row.nama,
    slug: row.slug,
    urutan: row.urutan,
    aktif: row.aktif,
    jumlahCabang: row.cabang.length,
    totalKuota: row.cabang.reduce((sum, item) => sum + item.kuota, 0),
    totalTerpakai: row.cabang.reduce((sum, item) => sum + item.terpakai, 0),
  }));

  const cabang: AdminCabang[] = cabangRows.map((row) => ({
    id: row.id,
    kode: row.kode,
    nama: row.nama,
    slug: row.slug,
    kategoriId: row.kategoriId,
    kategoriNama: row.kategori.nama,
    deskripsi: row.deskripsi,
    kuota: row.kuota,
    terpakai: row.terpakai,
    sisa: Math.max(0, row.kuota - row.terpakai),
    urutan: row.urutan,
    aktif: row.aktif,
    jumlahPendaftar: row._count.pendaftaran,
  }));

  return { kategori, cabang };
}

export async function getKategoriOptions() {
  return prisma.kategoriLomba.findMany({
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    select: { id: true, nama: true, aktif: true },
  });
}

export async function getCabangById(id: number) {
  if (!Number.isInteger(id) || id <= 0) return null;
  return prisma.cabangLomba.findUnique({
    where: { id },
    select: {
      id: true,
      kode: true,
      nama: true,
      slug: true,
      kategoriId: true,
      deskripsi: true,
      kuota: true,
      terpakai: true,
      urutan: true,
      aktif: true,
    },
  });
}

export async function getKategoriById(id: number) {
  if (!Number.isInteger(id) || id <= 0) return null;
  return prisma.kategoriLomba.findUnique({
    where: { id },
    select: { id: true, nama: true, slug: true, urutan: true, aktif: true },
  });
}
