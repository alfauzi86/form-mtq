/**
 * Seed data awal: cabang lomba contoh.
 * Jalankan: npm run db:seed
 *
 * Aman dijalankan berulang kali (upsert berdasarkan slug) dan tidak
 * mereset jumlah peserta terpakai / kuota yang sudah berjalan.
 */
import { prisma } from "../src/lib/db";
import { cabangLombaSeed } from "../src/data/cabang-lomba";

async function main() {
  console.log(`Seeding ${cabangLombaSeed.length} cabang lomba...`);

  for (const cabang of cabangLombaSeed) {
    await prisma.cabangLomba.upsert({
      where: { slug: cabang.slug },
      create: {
        kode: cabang.kode,
        slug: cabang.slug,
        nama: cabang.nama,
        kelompok: cabang.kelompok,
        deskripsi: cabang.deskripsi,
        kuota: cabang.kuota,
        urutan: cabang.urutan,
        aktif: cabang.aktif,
      },
      update: {
        kode: cabang.kode,
        nama: cabang.nama,
        kelompok: cabang.kelompok,
        deskripsi: cabang.deskripsi,
        kuota: cabang.kuota,
        urutan: cabang.urutan,
        aktif: cabang.aktif,
      },
    });
    console.log(`  ✓ ${cabang.nama}`);
  }

  const total = await prisma.cabangLomba.count();
  console.log(`Selesai. Total cabang lomba di database: ${total}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
