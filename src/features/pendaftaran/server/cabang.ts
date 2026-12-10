import { prisma } from "@/lib/db";

export type CabangAktif = {
  id: number;
  kode: string;
  nama: string;
  kelompok: string;
  deskripsi: string;
  kuota: number;
  terpakai: number;
  sisa: number;
  penuh: boolean;
};

export async function getCabangAktif(): Promise<CabangAktif[]> {
  const rows = await prisma.cabangLomba.findMany({
    where: { aktif: true },
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    select: {
      id: true,
      kode: true,
      nama: true,
      kelompok: true,
      deskripsi: true,
      kuota: true,
      terpakai: true,
    },
  });

  return rows.map((row) => {
    const sisa = Math.max(0, row.kuota - row.terpakai);
    return { ...row, sisa, penuh: sisa <= 0 };
  });
}

export type CabangRingkas = {
  id: number;
  nama: string;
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
    kelompok: row.kelompok,
    deskripsi: row.deskripsi,
    kuota: row.kuota,
    sisa: row.sisa,
  }));
}
