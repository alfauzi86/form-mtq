import { prisma } from "@/lib/db";

export type CabangAktif = {
  id: number;
  kode: string;
  nama: string;
  kategoriId: number;
  /** Nama kategori, dipertahankan dengan nama lama agar komponen tidak berubah. */
  kelompok: string;
  kategoriUrutan: number;
  deskripsi: string;
  kuota: number;
  terpakai: number;
  sisa: number;
  penuh: boolean;
};

export async function getCabangAktif(): Promise<CabangAktif[]> {
  const rows = await prisma.cabangLomba.findMany({
    where: { aktif: true, kategori: { aktif: true } },
    orderBy: [
      { kategori: { urutan: "asc" } },
      { urutan: "asc" },
      { nama: "asc" },
    ],
    select: {
      id: true,
      kode: true,
      nama: true,
      kategoriId: true,
      kategori: { select: { nama: true, urutan: true } },
      deskripsi: true,
      kuota: true,
      terpakai: true,
    },
  });

  return rows.map((row) => {
    const sisa = Math.max(0, row.kuota - row.terpakai);
    return {
      id: row.id,
      kode: row.kode,
      nama: row.nama,
      kategoriId: row.kategoriId,
      kelompok: row.kategori.nama,
      kategoriUrutan: row.kategori.urutan,
      deskripsi: row.deskripsi,
      kuota: row.kuota,
      terpakai: row.terpakai,
      sisa,
      penuh: sisa <= 0,
    };
  });
}

export type CabangRingkas = {
  id: number;
  nama: string;
  kategoriId: number;
  kelompok: string;
  deskripsi: string;
  kuota: number;
  sisa: number;
};

/** Ringkasan untuk landing page (tanpa data sensitif). */
export async function getCabangRingkas(): Promise<CabangRingkas[]> {
  const rows = await getCabangAktif();
  return rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    kategoriId: row.kategoriId,
    kelompok: row.kelompok,
    deskripsi: row.deskripsi,
    kuota: row.kuota,
    sisa: row.sisa,
  }));
}
