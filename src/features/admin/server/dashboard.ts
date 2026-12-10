import { prisma } from "@/lib/db";

const JAKARTA = "Asia/Jakarta";

function jakartaKey(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function startOfJakartaDay(offsetDays = 0) {
  const now = new Date();
  const key = jakartaKey(now);
  const start = new Date(`${key}T00:00:00+07:00`);
  start.setUTCDate(start.getUTCDate() - offsetDays);
  return start;
}

export type DashboardData = {
  total: number;
  hariIni: number;
  terverifikasi: number;
  ditolak: number;
  sudahDaftarUlang: number;
  belumDaftarUlang: number;
  totalKuota: number;
  totalTerpakai: number;
  totalSisa: number;
  perCabang: Array<{
    id: number;
    nama: string;
    kategori: string;
    aktif: boolean;
    kuota: number;
    terpakai: number;
  }>;
  perKategori: Array<{
    id: number;
    nama: string;
    kuota: number;
    terpakai: number;
    jumlahCabang: number;
  }>;
  tren: Array<{ tanggal: string; label: string; jumlah: number }>;
  terbaru: Array<{
    id: number;
    kode: string;
    nama: string;
    cabang: string;
    daftarUlang: boolean;
    createdAt: Date;
  }>;
};

export async function getDashboardData(): Promise<DashboardData> {
  const mulaiHariIni = startOfJakartaDay();
  const mulaiTren = startOfJakartaDay(13);

  const [
    total,
    hariIni,
    terverifikasi,
    ditolak,
    sudahDaftarUlang,
    belumDaftarUlang,
    cabang,
    kategori,
    terbaru,
    pendaftaranTren,
  ] = await Promise.all([
    prisma.pendaftaran.count(),
    prisma.pendaftaran.count({ where: { createdAt: { gte: mulaiHariIni } } }),
    prisma.pendaftaran.count({ where: { status: "TERVERIFIKASI" } }),
    prisma.pendaftaran.count({ where: { status: "DITOLAK" } }),
    prisma.pendaftaran.count({ where: { daftarUlang: true } }),
    prisma.pendaftaran.count({ where: { daftarUlang: false } }),
    prisma.cabangLomba.findMany({
      orderBy: [
        { kategori: { urutan: "asc" } },
        { urutan: "asc" },
        { nama: "asc" },
      ],
      select: {
        id: true,
        nama: true,
        aktif: true,
        kuota: true,
        terpakai: true,
        kategori: { select: { nama: true } },
      },
    }),
    prisma.kategoriLomba.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: {
        id: true,
        nama: true,
        cabang: { select: { kuota: true, terpakai: true } },
      },
    }),
    prisma.pendaftaran.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        kode: true,
        nama: true,
        daftarUlang: true,
        createdAt: true,
        cabang: { select: { nama: true } },
      },
    }),
    prisma.pendaftaran.findMany({
      where: { createdAt: { gte: mulaiTren } },
      select: { createdAt: true },
    }),
  ]);

  const totalKuota = cabang.reduce((sum, item) => sum + item.kuota, 0);
  const totalTerpakai = cabang.reduce((sum, item) => sum + item.terpakai, 0);

  const hitungPerHari = new Map<string, number>();
  for (const item of pendaftaranTren) {
    const key = jakartaKey(item.createdAt);
    hitungPerHari.set(key, (hitungPerHari.get(key) ?? 0) + 1);
  }

  const tren: DashboardData["tren"] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const tanggal = startOfJakartaDay(i);
    const key = jakartaKey(tanggal);
    tren.push({
      tanggal: key,
      label: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        timeZone: JAKARTA,
      }).format(tanggal),
      jumlah: hitungPerHari.get(key) ?? 0,
    });
  }

  return {
    total,
    hariIni,
    terverifikasi,
    ditolak,
    sudahDaftarUlang,
    belumDaftarUlang,
    totalKuota,
    totalTerpakai,
    totalSisa: Math.max(0, totalKuota - totalTerpakai),
    perCabang: cabang.map((item) => ({
      id: item.id,
      nama: item.nama,
      kategori: item.kategori.nama,
      aktif: item.aktif,
      kuota: item.kuota,
      terpakai: item.terpakai,
    })),
    perKategori: kategori.map((item) => ({
      id: item.id,
      nama: item.nama,
      kuota: item.cabang.reduce((sum, c) => sum + c.kuota, 0),
      terpakai: item.cabang.reduce((sum, c) => sum + c.terpakai, 0),
      jumlahCabang: item.cabang.length,
    })),
    tren,
    terbaru: terbaru.map((item) => ({
      id: item.id,
      kode: item.kode,
      nama: item.nama,
      cabang: item.cabang.nama,
      daftarUlang: item.daftarUlang,
      createdAt: item.createdAt,
    })),
  };
}
