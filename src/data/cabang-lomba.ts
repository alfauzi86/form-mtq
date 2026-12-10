export type KategoriLombaSeed = {
  nama: string;
  slug: string;
  urutan: number;
  aktif: boolean;
};

export type CabangLombaSeed = {
  kode: string;
  slug: string;
  nama: string;
  kategoriSlug: string;
  deskripsi: string;
  kuota: number;
  urutan: number;
  aktif: boolean;
};

/**
 * Data contoh kategori & cabang lomba.
 * Setelah halaman admin aktif, data ini hanya dipakai untuk pengisian awal
 * (seed tidak menimpa perubahan yang sudah dilakukan admin).
 */
export const kategoriLombaSeed: KategoriLombaSeed[] = [
  { nama: "Tilawah", slug: "tilawah", urutan: 1, aktif: true },
  { nama: "Tahfizh", slug: "tahfizh", urutan: 2, aktif: true },
  { nama: "Fahmil & Syarhil", slug: "fahmil-syarhil", urutan: 3, aktif: true },
  { nama: "Tafsir", slug: "tafsir", urutan: 4, aktif: true },
  { nama: "Khath", slug: "khath", urutan: 5, aktif: true },
  { nama: "Adzan", slug: "adzan", urutan: 6, aktif: true },
  { nama: "Qira'at", slug: "qiraat", urutan: 7, aktif: true },
];

export const cabangLombaSeed: CabangLombaSeed[] = [
  {
    kode: "TWD",
    slug: "tilawah-dewasa",
    nama: "Tilawah Al-Qur'an Dewasa",
    kategoriSlug: "tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori dewasa.",
    kuota: 60,
    urutan: 1,
    aktif: true,
  },
  {
    kode: "TRJ",
    slug: "tilawah-remaja",
    nama: "Tilawah Al-Qur'an Remaja",
    kategoriSlug: "tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori remaja.",
    kuota: 60,
    urutan: 2,
    aktif: true,
  },
  {
    kode: "TAN",
    slug: "tilawah-anak",
    nama: "Tilawah Al-Qur'an Anak",
    kategoriSlug: "tilawah",
    deskripsi: "Membaca Al-Qur'an dengan lagu dan tajwid, kategori anak.",
    kuota: 50,
    urutan: 3,
    aktif: true,
  },
  {
    kode: "TH1",
    slug: "tahfizh-1-juz",
    nama: "Tahfizh 1 Juz",
    kategoriSlug: "tahfizh",
    deskripsi: "Hafalan 1 juz Al-Qur'an beserta tajwidnya.",
    kuota: 50,
    urutan: 4,
    aktif: true,
  },
  {
    kode: "TH5",
    slug: "tahfizh-5-juz",
    nama: "Tahfizh 5 Juz",
    kategoriSlug: "tahfizh",
    deskripsi: "Hafalan 5 juz Al-Qur'an beserta tajwidnya.",
    kuota: 40,
    urutan: 5,
    aktif: true,
  },
  {
    kode: "TH10",
    slug: "tahfizh-10-juz",
    nama: "Tahfizh 10 Juz",
    kategoriSlug: "tahfizh",
    deskripsi: "Hafalan 10 juz Al-Qur'an beserta tajwidnya.",
    kuota: 30,
    urutan: 6,
    aktif: true,
  },
  {
    kode: "TH30",
    slug: "tahfizh-30-juz",
    nama: "Tahfizh 30 Juz",
    kategoriSlug: "tahfizh",
    deskripsi: "Hafalan 30 juz Al-Qur'an beserta tajwidnya.",
    kuota: 20,
    urutan: 7,
    aktif: true,
  },
  {
    kode: "TFS",
    slug: "tafsir-quran",
    nama: "Tafsir Al-Qur'an",
    kategoriSlug: "tafsir",
    deskripsi: "Pemaparan tafsir ayat Al-Qur'an sesuai kaidah ilmu tafsir.",
    kuota: 30,
    urutan: 8,
    aktif: true,
  },
  {
    kode: "FHM",
    slug: "fahmil-quran",
    nama: "Fahmil Qur'an (Beregu)",
    kategoriSlug: "fahmil-syarhil",
    deskripsi: "Cerdas cermat pemahaman Al-Qur'an secara beregu.",
    kuota: 24,
    urutan: 9,
    aktif: true,
  },
  {
    kode: "SYR",
    slug: "syarhil-quran",
    nama: "Syarhil Qur'an (Beregu)",
    kategoriSlug: "fahmil-syarhil",
    deskripsi: "Penyajian seni dan syiar kandungan Al-Qur'an secara beregu.",
    kuota: 24,
    urutan: 10,
    aktif: true,
  },
  {
    kode: "KHN",
    slug: "khath-naskah",
    nama: "Khath Naskah",
    kategoriSlug: "khath",
    deskripsi: "Menulis kaligrafi Al-Qur'an kategori naskah.",
    kuota: 30,
    urutan: 11,
    aktif: true,
  },
  {
    kode: "KHH",
    slug: "khath-hias",
    nama: "Khath Hias",
    kategoriSlug: "khath",
    deskripsi: "Menulis kaligrafi Al-Qur'an kategori hias.",
    kuota: 30,
    urutan: 12,
    aktif: true,
  },
  {
    kode: "ADZ",
    slug: "adzan",
    nama: "Adzan",
    kategoriSlug: "adzan",
    deskripsi: "Melantunkan adzan dengan suara dan tajwid yang baik.",
    kuota: 40,
    urutan: 13,
    aktif: true,
  },
  {
    kode: "QSB",
    slug: "qiraat-sabah",
    nama: "Qira'at Sab'ah",
    kategoriSlug: "qiraat",
    deskripsi: "Membaca Al-Qur'an dengan tujuh qira'at mutawatir.",
    kuota: 20,
    urutan: 14,
    aktif: true,
  },
];
