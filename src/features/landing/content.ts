import { kegiatan } from "@/config/kegiatan";
import { site } from "@/config/site";

import type { IdentitasSitus, LandingContent } from "./schema";

/**
 * Nilai awal konten landing page. Admin dapat mengubah semua teks ini dari
 * /admin/konten; nilai di sini dipakai sebagai fallback jika database belum
 * memiliki pengaturan konten.
 */
export const landingContentDefaults: LandingContent = {
  hero: {
    badge: `Pendaftaran online dibuka · ${kegiatan.tahun}`,
    judul: "Musabaqah Tilawatil Qur'an",
    judulAksen: `Kabupaten Kediri ${kegiatan.tahun}`,
    deskripsi:
      "Wujudkan generasi Qur'ani yang berakhlak mulia. Daftarkan dirimu pada cabang lomba MTQ tingkat Kabupaten Kediri — satu NIK untuk satu cabang lomba.",
    ctaUtama: "Mulai Pendaftaran",
    ctaSekunder: "Lihat Cabang & Kuota",
    catatan: "Pendaftaran gratis · Verifikasi data oleh panitia",
  },
  statistik: {
    cabang: "Cabang lomba",
    kuota: "Total kuota peserta",
    sisa: "Kuota tersisa",
    wilayah: "Kecamatan terjangkau",
  },
  tentang: {
    eyebrow: "Tentang kegiatan",
    judul: "Ajang prestasi generasi Qur'ani Kediri",
    paragraf: [
      `Musabaqah Tilawatil Qur'an (MTQ) merupakan agenda tahunan untuk menggali, meningkatkan, dan memasyarakatkan pemahaman serta pengamalan Al-Qur'an. Kegiatan ini mempertemukan peserta terbaik dari seluruh kecamatan di Kabupaten Kediri.`,
      `Tahun ${kegiatan.tahun}, MTQ kembali digelar dengan semangat "${kegiatan.tema}". Pendaftaran dilakukan sepenuhnya secara online agar lebih cepat, transparan, dan mudah diakses dari seluruh wilayah kabupaten.`,
    ],
    keunggulan: [
      {
        judul: "Satu NIK, satu cabang",
        deskripsi:
          "Validasi NIK memastikan tidak ada pendaftaran ganda pada cabang yang berbeda.",
      },
      {
        judul: "Kuota real-time",
        deskripsi:
          "Sisa kuota setiap cabang diperbarui langsung. Cabang yang penuh otomatis ditutup.",
      },
      {
        judul: "Bukti digital",
        deskripsi:
          "Nomor pendaftaran dan bukti resmi dalam bentuk PDF dapat diunduh setelah submit.",
      },
    ],
  },
  cabang: {
    eyebrow: "Cabang perlombaan",
    judul: "Pilih cabang yang sesuai",
    deskripsi:
      "Kuota diperbarui secara langsung. Cabang yang sudah penuh tidak dapat dipilih saat mendaftar.",
  },
  jadwal: {
    eyebrow: "Jadwal kegiatan",
    judul: `Tahapan MTQ ${kegiatan.tahun}`,
    deskripsi:
      "Jadwal berikut masih bersifat sementara dan dapat berubah. Pantau pengumuman resmi panitia.",
    items: [
      {
        tanggal: "5 Januari – 20 Februari",
        judul: "Pendaftaran online",
        deskripsi:
          "Peserta mendaftar melalui portal, memilih cabang lomba, dan mengunduh bukti pendaftaran.",
      },
      {
        tanggal: "21 – 25 Februari",
        judul: "Verifikasi data",
        deskripsi:
          "Panitia memeriksa kelengkapan dan keabsahan data peserta. Peserta dapat dihubungi melalui WhatsApp.",
      },
      {
        tanggal: "1 – 5 Maret",
        judul: "Pelaksanaan lomba",
        deskripsi:
          "Seluruh cabang lomba dilaksanakan di lokasi utama kegiatan sesuai jadwal masing-masing.",
      },
      {
        tanggal: "5 Maret",
        judul: "Penutupan & penghargaan",
        deskripsi:
          "Pengumuman juara, penyerahan hadiah, dan penutupan rangkaian MTQ.",
      },
    ],
  },
  syarat: {
    eyebrow: "Sebelum mendaftar",
    judul: "Syarat & ketentuan",
    items: [
      "Peserta merupakan warga Kabupaten Kediri yang dibuktikan dengan NIK yang valid.",
      "Satu NIK hanya dapat digunakan untuk mendaftar satu cabang lomba.",
      "Data yang diisi harus benar, lengkap, dan dapat dipertanggungjawabkan.",
      "Peserta wajib mengikuti seluruh ketentuan panitia dan jadwal yang ditetapkan.",
      "Peserta yang terbukti memberikan data palsu dapat didiskualifikasi.",
      "Kuota setiap cabang terbatas dan ditutup otomatis ketika penuh.",
    ],
  },
  faq: {
    eyebrow: "Pertanyaan umum",
    judul: "Hal yang sering ditanyakan",
    items: [
      {
        tanya: "Apakah boleh mendaftar lebih dari satu cabang lomba?",
        jawab:
          "Tidak. Satu NIK hanya dapat digunakan untuk satu cabang lomba. Sistem akan menolak pendaftaran kedua secara otomatis.",
      },
      {
        tanya: "Desa/kelurahan saya tidak ada di daftar, bagaimana?",
        jawab:
          "Pilih kecamatan terlebih dahulu, lalu ketik nama desa/kelurahan secara manual pada kolom yang tersedia. Data akan diverifikasi panitia.",
      },
      {
        tanya: "Apa yang saya dapatkan setelah mendaftar?",
        jawab:
          "Nomor pendaftaran, halaman bukti pendaftaran yang dapat di-screenshot, serta file PDF resmi yang bisa diunduh dan dicetak.",
      },
      {
        tanya: "Bagaimana jika kuota cabang pilihan saya sudah penuh?",
        jawab:
          "Cabang dengan kuota penuh tidak dapat dipilih. Silakan pilih cabang lain yang masih tersedia.",
      },
      {
        tanya: "Apakah pendaftaran dipungut biaya?",
        jawab:
          "Pendaftaran MTQ tidak dipungut biaya. Waspadai pihak yang meminta pembayaran atas nama panitia.",
      },
      {
        tanya: "Siapa yang bisa dihubungi jika ada kendala?",
        jawab: `Hubungi sekretariat panitia di ${site.kontak.telepon} atau ${site.kontak.email} pada ${site.kontak.jamLayanan}.`,
      },
    ],
  },
  cta: {
    judul: "Siap menjadi bagian dari MTQ tahun ini?",
    deskripsi:
      "Siapkan NIK dan data pribadi Anda. Proses pendaftaran hanya membutuhkan beberapa menit.",
    tombol: "Daftar Sekarang",
  },
};

export const identitasSitusDefaults = {
  nama: site.nama,
  deskripsi: site.deskripsi,
  kontak: { ...site.kontak },
  sosial: { ...site.sosial },
} satisfies IdentitasSitus;
