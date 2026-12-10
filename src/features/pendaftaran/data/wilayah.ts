import raw from "@/data/wilayah-kediri.json";

export type Desa = { kode: string; nama: string };
export type Kecamatan = { kode: string; nama: string; desa: Desa[] };

type WilayahData = {
  sumber: string;
  kodeKabupaten: string;
  kabupaten: string;
  provinsi: string;
  diperbarui: string;
  jumlahKecamatan: number;
  jumlahDesa: number;
  kecamatan: Kecamatan[];
};

export const wilayah = raw as WilayahData;
export const kecamatanList = wilayah.kecamatan;

export function getKecamatan(kode: string) {
  return kecamatanList.find((item) => item.kode === kode);
}

/** Cari desa berdasarkan nama (tidak peka huruf besar/kecil & spasi berlebih). */
export function findDesa(kecamatanKode: string, nama: string) {
  const normalized = nama.trim().toLowerCase();
  if (!normalized) return undefined;
  return getKecamatan(kecamatanKode)?.desa.find(
    (desa) => desa.nama.trim().toLowerCase() === normalized,
  );
}
