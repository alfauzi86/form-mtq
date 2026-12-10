/**
 * Seed data awal: kategori & cabang lomba contoh.
 * Jalankan: npm run db:seed
 *
 * Aman dijalankan berulang kali. Data yang sudah ada TIDAK ditimpa supaya
 * perubahan yang dibuat lewat halaman admin (nama, kuota, status aktif, dll.)
 * tidak hilang saat seed dijalankan ulang.
 */
import { prisma } from "../src/lib/db";
import {
  cabangLombaSeed,
  kategoriLombaSeed,
} from "../src/data/cabang-lomba";

async function main() {
  console.log(`Seeding ${kategoriLombaSeed.length} kategori lomba...`);

  for (const kategori of kategoriLombaSeed) {
    await prisma.kategoriLomba.upsert({
      where: { slug: kategori.slug },
      create: {
        nama: kategori.nama,
        slug: kategori.slug,
        urutan: kategori.urutan,
        aktif: kategori.aktif,
      },
      update: {},
    });
    console.log(`  + ${kategori.nama}`);
  }

  const kategoriRows = await prisma.kategoriLomba.findMany({
    select: { id: true, slug: true },
  });
  const kategoriBySlug = new Map(
    kategoriRows.map((row) => [row.slug, row.id]),
  );

  console.log(`\nSeeding ${cabangLombaSeed.length} cabang lomba...`);

  for (const cabang of cabangLombaSeed) {
    const kategoriId = kategoriBySlug.get(cabang.kategoriSlug);
    if (!kategoriId) {
      throw new Error(
        `Kategori "${cabang.kategoriSlug}" untuk cabang "${cabang.nama}" tidak ditemukan.`,
      );
    }

    await prisma.cabangLomba.upsert({
      where: { slug: cabang.slug },
      create: {
        kode: cabang.kode,
        slug: cabang.slug,
        nama: cabang.nama,
        kategoriId,
        deskripsi: cabang.deskripsi,
        kuota: cabang.kuota,
        urutan: cabang.urutan,
        aktif: cabang.aktif,
      },
      update: {},
    });
    console.log(`  + ${cabang.nama}`);
  }

  const totalKategori = await prisma.kategoriLomba.count();
  const totalCabang = await prisma.cabangLomba.count();
  console.log(
    `\nSelesai. Kategori: ${totalKategori}, cabang lomba: ${totalCabang}.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
