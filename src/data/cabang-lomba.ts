export type CabangLombaSeed = {
  kode: string;
  slug: string;
  nama: string;
  kelompok: string;
  deskripsi: string;
  kuota: number;
  urutan: number;
  aktif: boolean;
};

/**
 * Data contoh cabang lomba. Nantinya akan dikelola lewat halaman admin.
 * Ubah di sini lalu jalankan `npm run db:seed`.
 */
export const cabangLombaSeed: CabangLombaSeed[] = [
  {
    kode: "TWD",
    slug: "tilawah-dewasa",
    nama: "Tilawah Al-Qur'an Dewasa",
    kelompok: "Tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori dewasa.",
    kuota: 60,
    urutan: 1,
    aktif: true,
  },
  {
    kode: "TRJ",
    slug: "tilawah-remaja",
    nama: "Tilawah Al-Qur'an Remaja",
    kelompok: "Tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori remaja.",
    kuota: 60,
    urutan: 2,
    aktif: true,
  },
  {
    kode: "TAN",
    slug: "tilawah-anak",
    nama: "Tilawah Al-Qur'an Anak",
    kelompok: "Tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori anak.",
    kuota: 50,
    urutan: 3,
    aktif: true,
  },
  {
    kode: "TH1",
    slug: "tahfizh-1-juz",
    nama: "Tahfizh 1 Juz",
    kelompok: "Tahfizh",
    deskripsi: "Hafalan 1 juz Al-Qur'an beserta tajwidnya.",
    kuota: 50,
    urutan: 4,
    aktif: true,
  },
  {
    kode: "TH5",
    slug: "tahfizh-5-juz",
    nama: "Tahfizh 5 Juz",
    kelompok: "Tahfizh",
    deskripsi: "Hafalan 5 juz Al-Qur'an beserta tajwidnya.",
    kuota: 40,
    urutan: 5,
    aktif: true,
  },
  {
    kode: "TH10",
    slug: "tahfizh-10-juz",
    nama: "Tahfizh 10 Juz",
    kelompok: "Tahfizh",
    deskripsi: "Hafalan 10 juz Al-Qur'an beserta tajwidnya.",
    kuota: 30,
    urutan: 6,
    aktif: true,
  },
  {
    kode: "TH30",
    slug: "tahfizh-30-juz",
    nama: "Tahfizh 30 Juz",
    kelompok: "Tahfizh",
    deskripsi: "Hafalan 30 juz Al-Qur'an beserta tajwidnya.",
    kuota: 20,
    urutan: 7,
    aktif: true,
  },
  {
    kode: "TFS",
    slug: "tafsir-quran",
    nama: "Tafsir Al-Qur'an",
    kelompok: "Tafsir",
    deskripsi: "Pemaparan tafsir ayat Al-Qur'an sesuai kaidah ilmu tafsir.",
    kuota: 30,
    urutan: 8,
    aktif: true,
  },
  {
    kode: "FHM",
    slug: "fahmil-quran",
    nama: "Fahmil Qur'an (Beregu)",
    kelompok: "Fahmil & Syarhil",
    deskripsi: "Cerdas cermat pemahaman Al-Qur'an secara beregu.",
    kuota: 24,
    urutan: 9,
    aktif: true,
  },
  {
    kode: "SYR",
    slug: "syarhil-quran",
    nama: "Syarhil Qur'an (Beregu)",
    kelompok: "Fahmil & Syarhil",
    deskripsi: "Penyajian seni dan syiar kandungan Al-Qur'an secara beregu.",
    kuota: 24,
    urutan: 10,
    aktif: true,
  },
  {
    kode: "KHN",
    slug: "khath-naskah",
    nama: "Khath Naskah",
    kelompok: "Khath",
    deskripsi: "Menulis kaligrafi Al-Qur'an kategori naskah.",
    kuota: 30,
    urutan: 11,
    aktif: true,
  },
  {
    kode: "KHH",
    slug: "khath-hias",
    nama: "Khath Hias",
    kelompok: "Khath",
    deskripsi: "Menulis kaligrafi Al-Qur'an kategori hias.",
    kuota: 30,
    urutan: 12,
    aktif: true,
  },
  {
    kode: "ADZ",
    slug: "adzan",
    nama: "Adzan",
    kelompok: "Adzan",
    deskripsi: "Melantunkan adzan dengan suara dan tajwid yang baik.",
    kuota: 40,
    urutan: 13,
    aktif: true,
  },
  {
    kode: "QSB",
    slug: "qiraat-sabah",
    nama: "Qira'at Sab'ah",
    kelompok: "Qira'at",
    deskripsi: "Membaca Al-Qur'an dengan tujuh qira'at mutawatir.",
    kuota: 20,
    urutan: 14,
    aktif: true,
  },
];
