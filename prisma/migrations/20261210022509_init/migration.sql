-- CreateTable
CREATE TABLE "CabangLomba" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kode" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kelompok" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "kuota" INTEGER NOT NULL,
    "terpakai" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Pendaftaran" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kode" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "idempotencyKey" TEXT,
    "nikHash" TEXT NOT NULL,
    "nikEnc" TEXT NOT NULL,
    "nikMasked" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jenisKelamin" TEXT NOT NULL,
    "tempatLahir" TEXT NOT NULL,
    "tanggalLahir" DATETIME NOT NULL,
    "noHp" TEXT NOT NULL,
    "email" TEXT,
    "alamat" TEXT NOT NULL,
    "kecamatanKode" TEXT NOT NULL,
    "kecamatanNama" TEXT NOT NULL,
    "desaKode" TEXT,
    "desaNama" TEXT NOT NULL,
    "desaManual" BOOLEAN NOT NULL DEFAULT false,
    "sekolah" TEXT,
    "cabangId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'TERDAFTAR',
    "catatan" TEXT,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Pendaftaran_cabangId_fkey" FOREIGN KEY ("cabangId") REFERENCES "CabangLomba" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Pengaturan" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "value" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "CabangLomba_kode_key" ON "CabangLomba"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "CabangLomba_slug_key" ON "CabangLomba"("slug");

-- CreateIndex
CREATE INDEX "CabangLomba_aktif_urutan_idx" ON "CabangLomba"("aktif", "urutan");

-- CreateIndex
CREATE UNIQUE INDEX "Pendaftaran_kode_key" ON "Pendaftaran"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "Pendaftaran_token_key" ON "Pendaftaran"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Pendaftaran_idempotencyKey_key" ON "Pendaftaran"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "Pendaftaran_nikHash_key" ON "Pendaftaran"("nikHash");

-- CreateIndex
CREATE INDEX "Pendaftaran_cabangId_idx" ON "Pendaftaran"("cabangId");

-- CreateIndex
CREATE INDEX "Pendaftaran_createdAt_idx" ON "Pendaftaran"("createdAt");

-- CreateIndex
CREATE INDEX "RateLimit_expiresAt_idx" ON "RateLimit"("expiresAt");
