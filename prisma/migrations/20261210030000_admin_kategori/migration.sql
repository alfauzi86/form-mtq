-- CreateTable
CREATE TABLE "KategoriLomba" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "passwordUpdatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- Backfill kategori dari kelompok cabang yang sudah ada.
INSERT INTO "KategoriLomba" ("nama", "slug", "urutan", "aktif", "createdAt", "updatedAt")
SELECT DISTINCT
    "kelompok",
    lower(replace(replace(replace("kelompok", ' & ', '-'), ' ', '-'), '''', '')),
    0,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "CabangLomba"
ORDER BY "kelompok";

UPDATE "KategoriLomba" SET "urutan" = CASE "nama"
    WHEN 'Tilawah' THEN 1
    WHEN 'Tahfizh' THEN 2
    WHEN 'Fahmil & Syarhil' THEN 3
    WHEN 'Tafsir' THEN 4
    WHEN 'Khath' THEN 5
    WHEN 'Adzan' THEN 6
    WHEN 'Qira''at' THEN 7
    ELSE 99
END;

-- RedefineTables: CabangLomba memakai kategoriId (wajib, relasi ke KategoriLomba).
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_CabangLomba" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kode" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kategoriId" INTEGER NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "kuota" INTEGER NOT NULL,
    "terpakai" INTEGER NOT NULL DEFAULT 0,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CabangLomba_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "KategoriLomba" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

INSERT INTO "new_CabangLomba"
    ("id", "kode", "slug", "nama", "kategoriId", "deskripsi", "kuota", "terpakai", "aktif", "urutan", "createdAt", "updatedAt")
SELECT
    "CabangLomba"."id",
    "CabangLomba"."kode",
    "CabangLomba"."slug",
    "CabangLomba"."nama",
    (SELECT "KategoriLomba"."id" FROM "KategoriLomba" WHERE "KategoriLomba"."nama" = "CabangLomba"."kelompok"),
    "CabangLomba"."deskripsi",
    "CabangLomba"."kuota",
    "CabangLomba"."terpakai",
    "CabangLomba"."aktif",
    "CabangLomba"."urutan",
    "CabangLomba"."createdAt",
    "CabangLomba"."updatedAt"
FROM "CabangLomba";

DROP TABLE "CabangLomba";
ALTER TABLE "new_CabangLomba" RENAME TO "CabangLomba";

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- AlterTable: progres daftar ulang peserta.
ALTER TABLE "Pendaftaran" ADD COLUMN "daftarUlang" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Pendaftaran" ADD COLUMN "daftarUlangAt" DATETIME;

-- CreateIndex
CREATE UNIQUE INDEX "KategoriLomba_nama_key" ON "KategoriLomba"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "KategoriLomba_slug_key" ON "KategoriLomba"("slug");

-- CreateIndex
CREATE INDEX "KategoriLomba_aktif_urutan_idx" ON "KategoriLomba"("aktif", "urutan");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "Admin"("username");

-- CreateIndex
CREATE UNIQUE INDEX "CabangLomba_kode_key" ON "CabangLomba"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "CabangLomba_slug_key" ON "CabangLomba"("slug");

-- CreateIndex
CREATE INDEX "CabangLomba_kategoriId_idx" ON "CabangLomba"("kategoriId");

-- CreateIndex
CREATE INDEX "CabangLomba_aktif_urutan_idx" ON "CabangLomba"("aktif", "urutan");

-- CreateIndex
CREATE INDEX "Pendaftaran_status_idx" ON "Pendaftaran"("status");

-- CreateIndex
CREATE INDEX "Pendaftaran_daftarUlang_idx" ON "Pendaftaran"("daftarUlang");

-- CreateIndex
CREATE INDEX "Pendaftaran_kecamatanKode_idx" ON "Pendaftaran"("kecamatanKode");
