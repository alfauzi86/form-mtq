/**
 * Mengambil data kecamatan & desa/kelurahan Kabupaten Kediri dari API terbuka
 * wilayah.id (sumber: kode wilayah Kemendagri), lalu menyimpannya sebagai JSON
 * statis agar form cepat, stabil, dan tetap bisa dipakai walau API sedang down.
 *
 * Jalankan: npm run data:wilayah
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = "https://wilayah.id/api";
const KODE_KABUPATEN = "35.06"; // Kabupaten Kediri
const OUTPUT = path.join(process.cwd(), "src", "data", "wilayah-kediri.json");

type ApiItem = { code: string; name: string };

async function getJson<T>(url: string, attempt = 1): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} untuk ${url}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (attempt >= 3) throw error;
    await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    return getJson<T>(url, attempt + 1);
  }
}

const collator = new Intl.Collator("id", { sensitivity: "base" });

async function main() {
  console.log(`Mengambil data wilayah Kabupaten Kediri (${KODE_KABUPATEN})...`);

  const districts = await getJson<{ data: ApiItem[] }>(
    `${BASE_URL}/districts/${KODE_KABUPATEN}.json`,
  );

  const kecamatan = [];
  for (const district of districts.data) {
    const villages = await getJson<{ data: ApiItem[] }>(
      `${BASE_URL}/villages/${district.code}.json`,
    );

    kecamatan.push({
      kode: district.code,
      nama: district.name,
      desa: villages.data
        .map((village) => ({ kode: village.code, nama: village.name }))
        .sort((a, b) => collator.compare(a.nama, b.nama)),
    });
    console.log(
      `  ✓ ${district.name} (${villages.data.length} desa/kelurahan)`,
    );
  }

  kecamatan.sort((a, b) => collator.compare(a.nama, b.nama));

  const payload = {
    sumber: "https://wilayah.id",
    kodeKabupaten: KODE_KABUPATEN,
    kabupaten: "Kabupaten Kediri",
    provinsi: "Jawa Timur",
    diperbarui: new Date().toISOString().slice(0, 10),
    jumlahKecamatan: kecamatan.length,
    jumlahDesa: kecamatan.reduce((total, item) => total + item.desa.length, 0),
    kecamatan,
  };

  await mkdir(path.dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(
    `Selesai: ${payload.jumlahKecamatan} kecamatan, ${payload.jumlahDesa} desa/kelurahan -> ${OUTPUT}`,
  );
}

main().catch((error) => {
  console.error("Gagal mengambil data wilayah:", error);
  process.exit(1);
});
