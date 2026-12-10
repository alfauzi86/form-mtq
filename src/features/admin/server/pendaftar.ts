import { prisma } from "@/lib/db";
import { kecamatanList } from "@/features/pendaftaran/data/wilayah";

export const PAGE_SIZE = 25;

export type PendaftarFilter = {
  q?: string;
  cabang?: string;
  kategori?: string;
  kecamatan?: string;
  status?: string;
  daftarUlang?: string;
  page?: string;
};

export type PendaftarListParams = {
  q: string;
  cabangId: number | null;
  kategoriId: number | null;
  kecamatanKode: string;
  status: string;
  daftarUlang: string;
  page: number;
};

const STATUS_VALUES = ["TERDAFTAR", "TERVERIFIKASI", "DITOLAK"] as const;

export function parsePendaftarFilter(
  input: PendaftarFilter,
): PendaftarListParams {
  const cabangId = Number(input.cabang);
  const kategoriId = Number(input.kategori);
  const page = Number(input.page);

  return {
    q: (input.q ?? "").trim().slice(0, 100),
    cabangId: Number.isInteger(cabangId) && cabangId > 0 ? cabangId : null,
    kategoriId:
      Number.isInteger(kategoriId) && kategoriId > 0 ? kategoriId : null,
    kecamatanKode: (input.kecamatan ?? "").trim().slice(0, 10),
    status: STATUS_VALUES.includes(
      (input.status ?? "") as (typeof STATUS_VALUES)[number],
    )
      ? (input.status as (typeof STATUS_VALUES)[number])
      : "",
    daftarUlang:
      input.daftarUlang === "sudah" || input.daftarUlang === "belum"
        ? input.daftarUlang
        : "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export type PendaftarRow = {
  id: number;
  kode: string;
  nama: string;
  nikMasked: string;
  noHp: string;
  kecamatanNama: string;
  cabangNama: string;
  kategoriNama: string;
  status: string;
  daftarUlang: boolean;
  daftarUlangAt: Date | null;
  createdAt: Date;
};

export async function getPendaftarList(params: PendaftarListParams) {
  const where = {
    ...(params.cabangId ? { cabangId: params.cabangId } : {}),
    ...(params.kategoriId
      ? { cabang: { kategoriId: params.kategoriId } }
      : {}),
    ...(params.kecamatanKode ? { kecamatanKode: params.kecamatanKode } : {}),
    ...(params.status ? { status: params.status } : {}),
    ...(params.daftarUlang
      ? { daftarUlang: params.daftarUlang === "sudah" }
      : {}),
    ...(params.q
      ? {
          OR: [
            { nama: { contains: params.q } },
            { kode: { contains: params.q } },
            { noHp: { contains: params.q } },
            { nikMasked: { contains: params.q } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.pendaftaran.count({ where }),
    prisma.pendaftaran.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (params.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        kode: true,
        nama: true,
        nikMasked: true,
        noHp: true,
        kecamatanNama: true,
        status: true,
        daftarUlang: true,
        daftarUlangAt: true,
        createdAt: true,
        cabang: {
          select: { nama: true, kategori: { select: { nama: true } } },
        },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(params.page, totalPages);

  return {
    rows: rows.map((row) => ({
      id: row.id,
      kode: row.kode,
      nama: row.nama,
      nikMasked: row.nikMasked,
      noHp: row.noHp,
      kecamatanNama: row.kecamatanNama,
      status: row.status,
      daftarUlang: row.daftarUlang,
      daftarUlangAt: row.daftarUlangAt,
      createdAt: row.createdAt,
      cabangNama: row.cabang.nama,
      kategoriNama: row.cabang.kategori.nama,
    })) satisfies PendaftarRow[],
    total,
    totalPages,
    page,
  };
}

export async function getPendaftarFilterOptions() {
  const [kategori, cabang] = await Promise.all([
    prisma.kategoriLomba.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: { id: true, nama: true, aktif: true },
    }),
    prisma.cabangLomba.findMany({
      orderBy: [{ kategori: { urutan: "asc" } }, { urutan: "asc" }],
      select: { id: true, nama: true, kategoriId: true, aktif: true },
    }),
  ]);

  return {
    kategori,
    cabang,
    kecamatan: kecamatanList.map((item) => ({
      kode: item.kode,
      nama: item.nama,
    })),
  };
}

export async function getPendaftarDetail(id: number) {
  if (!Number.isInteger(id) || id <= 0) return null;

  const row = await prisma.pendaftaran.findUnique({
    where: { id },
    select: {
      id: true,
      kode: true,
      token: true,
      nikMasked: true,
      nama: true,
      jenisKelamin: true,
      tempatLahir: true,
      tanggalLahir: true,
      noHp: true,
      email: true,
      alamat: true,
      kecamatanKode: true,
      kecamatanNama: true,
      desaNama: true,
      desaManual: true,
      sekolah: true,
      status: true,
      catatan: true,
      daftarUlang: true,
      daftarUlangAt: true,
      createdAt: true,
      updatedAt: true,
      cabang: {
        select: {
          id: true,
          nama: true,
          kode: true,
          kategori: { select: { nama: true } },
        },
      },
    },
  });

  if (!row) return null;

  return {
    ...row,
    cabangNama: row.cabang.nama,
    cabangKode: row.cabang.kode,
    kategoriNama: row.cabang.kategori.nama,
  };
}
