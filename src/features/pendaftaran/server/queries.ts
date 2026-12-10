import { prisma } from "@/lib/db";

export type PendaftaranPublik = {
  kode: string;
  token: string;
  nama: string;
  nikMasked: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: Date;
  noHp: string;
  email: string | null;
  alamat: string;
  kecamatanNama: string;
  desaNama: string;
  desaManual: boolean;
  sekolah: string | null;
  cabangNama: string;
  cabangKelompok: string;
  status: string;
  createdAt: Date;
};

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,64}$/;

/**
 * Halaman sukses & PDF hanya bisa diakses dengan token acak (bukan nomor urut),
 * sehingga tidak bisa ditebak atau dienumerasi.
 */
export async function getPendaftaranByToken(
  token: string,
): Promise<PendaftaranPublik | null> {
  if (!TOKEN_PATTERN.test(token)) return null;

  const row = await prisma.pendaftaran.findUnique({
    where: { token },
    select: {
      kode: true,
      token: true,
      nama: true,
      nikMasked: true,
      jenisKelamin: true,
      tempatLahir: true,
      tanggalLahir: true,
      noHp: true,
      email: true,
      alamat: true,
      kecamatanNama: true,
      desaNama: true,
      desaManual: true,
      sekolah: true,
      status: true,
      createdAt: true,
      cabang: { select: { nama: true, kategori: { select: { nama: true } } } },
    },
  });

  if (!row) return null;

  return {
    ...row,
    cabangNama: row.cabang.nama,
    cabangKelompok: row.cabang.kategori.nama,
  };
}
