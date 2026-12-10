/**
 * Konfigurasi kegiatan. Tahun bisa diubah lewat env NEXT_PUBLIC_TAHUN_KEGIATAN
 * atau langsung di file ini. Nomor pendaftaran mengikuti tahun yang aktif.
 */
const tahun = Number(process.env.NEXT_PUBLIC_TAHUN_KEGIATAN) || 2028;

export const kegiatan = {
  tahun,
  edisi: "XXX", // placeholder: sesuaikan dengan edisi MTQ kabupaten
  nama: "Musabaqah Tilawatil Qur'an",
  singkatan: "MTQ",
  tingkat: "Kabupaten Kediri",
  namaLengkap: `Musabaqah Tilawatil Qur'an (MTQ) Ke-XXX Tingkat Kabupaten Kediri Tahun ${tahun}`,
  tema: "Membangun Generasi Qur'ani yang Berakhlak Mulia",
  arabic: "مُسَابَقَةُ تِلَاوَةِ الْقُرْآنِ",
  mulai: `${tahun}-03-01T08:00:00+07:00`,
  selesai: `${tahun}-03-05T22:00:00+07:00`,
  lokasi: "Kantor Kementerian Agama Kabupaten Kediri",
  alamatLokasi: "Jl. ... No. ..., Kabupaten Kediri, Jawa Timur",
  penyelenggara: "LPTQ Kabupaten Kediri",
  pendaftaranDibuka: `${tahun}-01-05T00:00:00+07:00`,
  pendaftaranDitutup: `${tahun}-02-20T23:59:59+07:00`,
} as const;

/** Format nomor pendaftaran, mis. MTQ-2028-000123. */
export function formatKodePendaftaran(id: number) {
  return `MTQ-${tahun}-${String(id).padStart(6, "0")}`;
}
