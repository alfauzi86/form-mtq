# Pendaftaran MTQ Kabupaten Kediri

Portal pendaftaran peserta Musabaqah Tilawatil Qur'an (MTQ) tingkat Kabupaten Kediri.
Tahun kegiatan dan data awal masih berupa **placeholder**; konten landing, kategori,
dan cabang lomba dapat diubah kapan saja lewat panel admin.

- Landing page berisi informasi kegiatan, cabang lomba, sisa kuota, jadwal, syarat, dan FAQ.
- Halaman pendaftaran memvalidasi data peserta, membatasi **1 NIK untuk 1 cabang lomba**,
  menutup cabang yang kuotanya penuh, serta menghasilkan nomor pendaftaran + bukti PDF.
- Panel admin untuk mengelola konten landing, kategori/cabang/kuota, data pendaftar,
  status verifikasi, dan progres daftar ulang.
- Siap jalan di lokal dengan SQLite dan siap deploy ke **Vercel + Turso**.

## Stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, TypeScript) |
| Styling | Tailwind CSS v4 + komponen bergaya shadcn/ui |
| Form & validasi | React Hook Form + Zod 4 (schema dipakai client & server) |
| Database | Prisma 7 + `@prisma/adapter-libsql` |
| Lokal | SQLite (`file:./prisma/dev.db`) |
| Produksi | Turso (`libsql://...`) |
| Captcha | Cloudflare Turnstile |
| PDF | `pdf-lib` + QR code (`qrcode`) |

## Struktur folder

```
prisma/
  schema.prisma              model database
  migrations/                migrasi SQL (dipakai juga untuk Turso)
scripts/
  fetch-wilayah.ts           ambil 26 kecamatan & 344 desa dari API wilayah.id
  seed.ts                    seed kategori & cabang lomba contoh
  admin-init.ts              buat / reset satu-satunya akun admin
  push-turso.ts              apply migrasi ke Turso (idempotent)
  smoke-test.ts              uji API: submit, idempotensi, NIK ganda, kuota, PDF
  e2e.ts                     uji browser: isi form, captcha, submit, halaman sukses
  admin-e2e.ts               uji browser panel admin (login, CRUD, daftar ulang)
src/
  app/
    (public)/                         landing, form, halaman sukses
    admin/login/                      login admin
    admin/(protected)/                dashboard, pendaftar, cabang, konten, akun
    api/pendaftaran/                  submit + PDF
    api/admin/export/                 ekspor CSV pendaftar
    robots.ts · sitemap.ts
  config/
    kegiatan.ts                       tahun, tanggal, lokasi, format nomor
    site.ts                           identitas & kontak default
  data/
    wilayah-kediri.json               data wilayah (hasil generate)
    cabang-lomba.ts                   data contoh kategori & cabang lomba
  features/
    landing/                          konten default + komponen landing
    admin/                            auth session, form/aksi, query admin
    pendaftaran/
      components/                     form, picker cabang, wilayah, turnstile
      data/wilayah.ts                 helper baca data wilayah
      schemas.ts                      validasi Zod
      server/                         query, submit atomik, generator PDF
  components/ui/                      komponen dasar (button, input, dll.)
  lib/                                db, env, crypto, turnstile, rate limit, admin auth
```

## Menjalankan di lokal

Prasyarat: **Node.js 20+** dan npm.

```bash
npm install

# siapkan environment
cp .env.example .env.local        # PowerShell: Copy-Item .env.example .env.local
```

Buat tiga rahasia acak untuk `.env.local`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"    # NIK_HASH_PEPPER
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))" # NIK_ENC_KEY
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"    # ADMIN_SESSION_SECRET
```

Lalu siapkan database, akun admin, dan jalankan:

```bash
npm run db:migrate     # buat SQLite lokal + terapkan migrasi
npm run db:seed        # isi kategori & 14 cabang lomba contoh
npm run admin:init     # buat akun dari ADMIN_USERNAME + ADMIN_PASSWORD
npm run dev            # http://localhost:3000
```

Login admin ada di `http://localhost:3000/admin` (link kecil juga tersedia di
footer landing page).

Data wilayah sudah tersedia di `src/data/wilayah-kediri.json`. Untuk
memperbarui dari sumbernya:

```bash
npm run data:wilayah
```

> Di lokal, Turnstile memakai **test key resmi Cloudflare** (selalu lolos).
> Ganti dengan kunci produksi saat deploy.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan server pengembangan |
| `npm run build` | Generate Prisma Client + build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Buat/terapkan migrasi di database lokal |
| `npm run db:seed` | Seed kategori & cabang lomba (tidak menimpa data yang sudah diedit) |
| `npm run admin:init` | Buat / reset akun admin dari env |
| `npm run db:studio` | Buka Prisma Studio |
| `npm run db:push:turso` | Terapkan migrasi ke Turso |
| `npm run data:wilayah` | Regenerasi data kecamatan/desa |
| `npm run test:smoke` | Uji API end-to-end (server harus jalan) |
| `npm run test:admin` | Uji panel admin lewat Chrome (server harus jalan) |
| `npm run test:e2e` | Uji form lewat Chrome (server harus jalan) |

## Environment

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | ya | `file:./prisma/dev.db` di lokal, `libsql://...` di Turso |
| `TURSO_AUTH_TOKEN` | produksi | Token database Turso |
| `APP_URL` | ya | URL publik aplikasi; dipakai untuk QR & validasi origin |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | ya | Site key Turnstile |
| `TURNSTILE_SECRET_KEY` | ya | Secret key Turnstile (hanya server) |
| `NIK_HASH_PEPPER` | ya | String acak ≥ 32 karakter untuk hash NIK/IP |
| `NIK_ENC_KEY` | ya | 32 byte acak base64 untuk enkripsi NIK (AES-256-GCM) |
| `ADMIN_SESSION_SECRET` | ya | String acak ≥ 32 karakter untuk tanda tangan cookie sesi admin |
| `ADMIN_USERNAME` | saat init | Username akun admin, dipakai `npm run admin:init` |
| `ADMIN_PASSWORD` | saat init | Password akun admin (min. 10 karakter), hanya dipakai saat init |
| `NEXT_PUBLIC_TAHUN_KEGIATAN` | tidak | Override tahun; default 2028 di `src/config/kegiatan.ts` |

Di produksi, `NIK_HASH_PEPPER`, `NIK_ENC_KEY`, dan `ADMIN_SESSION_SECRET`
**tidak boleh** memakai nilai default pengembangan — aplikasi akan menolak
start (`src/lib/env.ts`).

## Yang perlu diganti sebelum dipakai

- `src/config/kegiatan.ts` — tahun, edisi, tanggal, lokasi, tema, kontak penyelenggara.
- Melalui **`/admin/konten`** — teks hero, statistik, tentang, jadwal, syarat, FAQ,
  CTA, serta identitas dan kontak footer.
- Melalui **`/admin/cabang`** — kategori, cabang, deskripsi, kuota, dan status tampil.
- `src/data/cabang-lomba.ts` — hanya data contoh awal untuk seed. `npm run db:seed`
  tidak menimpa nama/kuota yang sudah diedit lewat admin.
- `.env.local` / env Vercel — kunci Turnstile produksi, rahasia NIK, dan
  `ADMIN_SESSION_SECRET`.

## Alur & aturan pendaftaran

1. Pendaftar mengisi data diri, alamat, dan memilih satu cabang lomba.
2. Kecamatan berasal dari daftar 26 kecamatan Kabupaten Kediri (urut A–Z);
   desa/kelurahan mengikuti kecamatan (urut A–Z) dan boleh ditulis manual bila
   tidak ada di daftar — akan ditandai `desaManual` untuk diverifikasi panitia.
3. Kuota dicek di UI **dan** di server. Reservasi kuota memakai satu statement
   atomik (`UPDATE ... WHERE terpakai < kuota`) di dalam transaksi, sehingga
   tidak bisa ditembus walaupun banyak request bersamaan.
4. NIK disimpan sebagai hash unik (SHA-256 + pepper) dan ciphertext
   (AES-256-GCM). Satu NIK hanya bisa membuat satu pendaftaran.
5. Setelah submit, pendaftar diarahkan ke halaman sukses berisi nomor
   pendaftaran (mis. `MTQ-2028-000123`) yang bisa di-screenshot, tombol unduh
   PDF, dan tombol cetak.

## Pengamanan formulir

- Cloudflare Turnstile diverifikasi di server (token sekali pakai).
- Rate limit per IP disimpan di database (8 submit / 10 menit, 30 / jam).
- Idempotency key mencegah data ganda saat klik berulang atau retry jaringan.
- Unique constraint `nikHash` dan `idempotencyKey` sebagai pengaman terakhir.
- Honeypot + token form bertanda tangan HMAC (minimal 3 detik, kedaluwarsa 2 jam).
- Pengecekan `Origin` (anti CSRF), wajib JSON, batas ukuran body, validasi Zod.
- Halaman sukses & PDF hanya bisa diakses lewat token acak, bukan nomor urut.
- Security headers + CSP (hanya mengizinkan domain Turnstile).
- NIK tidak pernah disimpan mentah; tampilan memakai NIK tersamarkan.

## Panel admin

- URL: `/admin` (login di `/admin/login`), tautan kecil juga ada di footer landing.
- **Satu akun admin.** Username & password diatur lewat `ADMIN_USERNAME` +
  `ADMIN_PASSWORD` saat menjalankan `npm run admin:init`.
- Password disimpan sebagai **hash scrypt + salt** (tidak bisa didekripsi).
  Password bisa diganti dari `/admin/akun`; semua sesi lama otomatis berakhir.
- Sesi memakai cookie `HttpOnly` bertanda tangan HMAC, berlaku 8 jam. Login
  dibatasi 6 percobaan / 15 menit per IP.
- `/admin/*` dan `/api/admin/*` tidak diindeks mesin pencari.

Fitur:

| Halaman | Fungsi |
| --- | --- |
| `/admin` | Statistik pendaftar, kuota, tren 14 hari, progres per kategori/cabang |
| `/admin/pendaftar` | Cari, filter (cabang, kategori, kecamatan, status, daftar ulang), paginasi, ekspor CSV |
| `/admin/pendaftar/[id]` | Detail peserta, ubah status verifikasi, tandai daftar ulang, unduh PDF |
| `/admin/cabang` | CRUD kategori & cabang, atur kuota dan status tampil |
| `/admin/konten` | Editor seluruh teks landing + identitas & kontak footer |
| `/admin/akun` | Ganti password admin |

Aturan pengelolaan:

- Satu NIK tetap hanya boleh untuk satu cabang lomba.
- Kuota tidak boleh diturunkan di bawah jumlah peserta yang sudah terdaftar.
- Kategori hanya bisa dihapus bila tidak punya cabang.
- Cabang hanya bisa dihapus bila belum punya pendaftar; jika sudah ada,
  gunakan **nonaktifkan** agar data historis dan bukti pendaftaran tetap aman.
- Status verifikasi (`TERDAFTAR` / `TERVERIFIKASI` / `DITOLAK`) terpisah dari
  progres daftar ulang (`belum` / `sudah` + waktu daftar ulang).
- Setiap perubahan konten/cabang langsung merevalidasi landing page.

## Deploy ke Vercel + Turso

### 1. Buat database Turso

```bash
turso auth login
turso db create mtq-kediri
turso db show mtq-kediri --url          # -> DATABASE_URL
turso db tokens create mtq-kediri       # -> TURSO_AUTH_TOKEN
```

### 2. Terapkan skema & seed ke Turso

PowerShell (macOS/Linux: gunakan `export`):

```powershell
$env:DATABASE_URL="libsql://<db>-<org>.turso.io"
$env:TURSO_AUTH_TOKEN="<token>"
$env:ADMIN_SESSION_SECRET="<string-acak-32+>"
$env:ADMIN_USERNAME="admin"
$env:ADMIN_PASSWORD="<password-kuat-10+>"

npm run db:push:turso
npm run db:seed
npm run admin:init
```

`db:push:turso` mencatat migrasi yang sudah diterapkan di tabel
`_app_migrations`, jadi aman dijalankan berulang.

### 3. Deploy di Vercel

1. Import repository ini sebagai project Vercel (framework terdeteksi otomatis).
2. Tambahkan environment variables untuk **Production** (dan Preview bila perlu):
   `DATABASE_URL`, `TURSO_AUTH_TOKEN`, `APP_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`,
   `TURNSTILE_SECRET_KEY`, `NIK_HASH_PEPPER`, `NIK_ENC_KEY`,
   `ADMIN_SESSION_SECRET`. Variabel `ADMIN_USERNAME` / `ADMIN_PASSWORD` tidak
   perlu dipasang di Vercel setelah akun dibuat (kecuali ingin reset akun lewat
   `npm run admin:init` dengan env produksi).
3. `APP_URL` harus URL final, mis. `https://mtq-kediri.vercel.app` atau domain
   kustom — dipakai pada QR bukti pendaftaran dan validasi `Origin`.
4. Deploy. Build command bawaan `npm run build` sudah menjalankan
   `prisma generate`.
5. Tambahkan domain produksi ke widget Turnstile di dashboard Cloudflare, lalu
   ganti site/secret key dari test key ke kunci produksi.

### Migrasi berikutnya

Setelah mengubah `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name perubahan_tertentu   # lokal
npm run db:push:turso                              # ke Turso (dengan env produksi)
```

Commit folder `prisma/migrations` agar dapat diterapkan di mesin/CI lain.

## Pengujian

Dengan server berjalan di `http://localhost:3000`:

```bash
npm run test:smoke   # API: submit, retry, NIK ganda, kuota penuh, PDF
npm run test:admin   # Chrome: login, CRUD cabang, konten, daftar ulang, CSV, logout
npm run test:e2e     # Chrome: isi form -> Turnstile -> submit -> halaman sukses
```

Semuanya membersihkan data uji di akhir. `test:e2e` dan `test:admin` memakai
Chrome yang terpasang (`channel: "chrome"`), tanpa mengunduh browser.
`test:admin` memakai `ADMIN_USERNAME` + `ADMIN_PASSWORD` dari env lokal.

## Sumber data wilayah

Data kecamatan/desa diambil dari [wilayah.id](https://wilayah.id) (turunan kode
wilayah Kemendagri) untuk kode Kabupaten Kediri `35.06`: 26 kecamatan dan
344 desa/kelurahan. Regenerasi dengan `npm run data:wilayah`.

## Rencana lanjutan

- Notifikasi WhatsApp/email otomatis dan unggah berkas pendukung peserta.
- Buku panduan/juknis PDF dan pengumuman juara.
- Multi-panitia dengan peran berbeda (saat ini sengaja satu akun).
- Audit log perubahan data admin.
