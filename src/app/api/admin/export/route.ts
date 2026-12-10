import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  TERDAFTAR: "Terdaftar",
  TERVERIFIKASI: "Terverifikasi",
  DITOLAK: "Ditolak",
};

function csvCell(value: unknown) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (/[",\n\r;]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function tanggal(value: Date | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(value);
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return new Response("Tidak diizinkan", { status: 401 });
  }

  const rows = await prisma.pendaftaran.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      kode: true,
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
      sekolah: true,
      status: true,
      daftarUlang: true,
      daftarUlangAt: true,
      createdAt: true,
      cabang: {
        select: { nama: true, kategori: { select: { nama: true } } },
      },
    },
  });

  const header = [
    "Kode",
    "Nama",
    "NIK",
    "Jenis Kelamin",
    "Tempat Lahir",
    "Tanggal Lahir",
    "No. HP",
    "Email",
    "Alamat",
    "Kecamatan",
    "Desa/Kelurahan",
    "Sekolah",
    "Kategori",
    "Cabang",
    "Status",
    "Daftar Ulang",
    "Waktu Daftar Ulang",
    "Tanggal Daftar",
  ];

  const lines = [header.map(csvCell).join(",")];

  for (const row of rows) {
    lines.push(
      [
        row.kode,
        row.nama,
        row.nikMasked,
        row.jenisKelamin === "L" ? "Laki-laki" : "Perempuan",
        row.tempatLahir,
        tanggal(row.tanggalLahir),
        row.noHp,
        row.email ?? "",
        row.alamat,
        row.kecamatanNama,
        row.desaNama,
        row.sekolah ?? "",
        row.cabang.kategori.nama,
        row.cabang.nama,
        STATUS_LABEL[row.status] ?? row.status,
        row.daftarUlang ? "Sudah" : "Belum",
        tanggal(row.daftarUlangAt),
        tanggal(row.createdAt),
      ]
        .map(csvCell)
        .join(","),
    );
  }

  const stamp = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  // BOM agar Excel membaca UTF-8 dengan benar.
  const body = `\uFEFF${lines.join("\r\n")}`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pendaftar-mtq-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
