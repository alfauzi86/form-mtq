import { Prisma } from "@/generated/prisma/client";
import { formatKodePendaftaran } from "@/config/kegiatan";
import { encryptNik, hashNik, maskNik, randomToken } from "@/lib/crypto";
import { prisma } from "@/lib/db";

import { findDesa, getKecamatan } from "../data/wilayah";
import { normalizeNoHp, type PendaftaranInput } from "../schemas";

export type PendaftaranErrorCode =
  | "NIK_TERDAFTAR"
  | "KUOTA_PENUH"
  | "CABANG_TIDAK_ADA"
  | "DATA_GANDA";

export class PendaftaranError extends Error {
  constructor(
    public readonly code: PendaftaranErrorCode,
    message: string,
    public readonly detail?: string,
  ) {
    super(message);
    this.name = "PendaftaranError";
  }
}

export type SubmitMeta = {
  ipHash: string;
  userAgent: string | null;
  idempotencyKey: string;
};

export type SubmitResult = {
  kode: string;
  token: string;
  nama: string;
};

function isPrismaKnownError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError;
}

function isUniqueViolation(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return isPrismaKnownError(error) && error.code === "P2002";
}

function uniqueTarget(error: Prisma.PrismaClientKnownRequestError) {
  const target = error.meta?.target;
  if (Array.isArray(target)) return target.join(",");
  return typeof target === "string" ? target : "";
}

async function findExistingByNik(nikHash: string) {
  return prisma.pendaftaran.findUnique({
    where: { nikHash },
    select: {
      kode: true,
      token: true,
      nama: true,
      cabang: { select: { nama: true } },
    },
  });
}

async function findExistingByIdempotencyKey(key: string) {
  return prisma.pendaftaran.findUnique({
    where: { idempotencyKey: key },
    select: { kode: true, token: true, nama: true },
  });
}

/**
 * Menyimpan pendaftaran + melakukan reservasi kuota secara atomik.
 * Urutan penting:
 *  1. cek cepat (NIK, idempotency, kuota) untuk pesan error yang ramah,
 *  2. dalam transaksi: increment kuota bersyarat, lalu insert pendaftaran,
 *  3. unique constraint (nikHash & idempotencyKey) menjadi pengaman terakhir.
 */
export async function submitPendaftaran(
  input: PendaftaranInput,
  meta: SubmitMeta,
): Promise<SubmitResult> {
  const existingIdempotent = await findExistingByIdempotencyKey(
    meta.idempotencyKey,
  );
  if (existingIdempotent) return existingIdempotent;

  const nikHash = hashNik(input.nik);
  const existingNik = await findExistingByNik(nikHash);
  if (existingNik) {
    throw new PendaftaranError(
      "NIK_TERDAFTAR",
      `NIK ini sudah digunakan untuk mendaftar cabang ${existingNik.cabang.nama}. Satu NIK hanya boleh mendaftar satu cabang lomba.`,
    );
  }

  const cabang = await prisma.cabangLomba.findUnique({
    where: { id: input.cabangId },
    select: { id: true, nama: true, aktif: true, kuota: true, terpakai: true },
  });

  if (!cabang || !cabang.aktif) {
    throw new PendaftaranError(
      "CABANG_TIDAK_ADA",
      "Cabang lomba yang dipilih tidak tersedia.",
    );
  }

  if (cabang.terpakai >= cabang.kuota) {
    throw new PendaftaranError(
      "KUOTA_PENUH",
      `Kuota cabang ${cabang.nama} sudah penuh. Silakan pilih cabang lain.`,
    );
  }

  const kecamatan = getKecamatan(input.kecamatanKode);
  if (!kecamatan) {
    throw new PendaftaranError(
      "CABANG_TIDAK_ADA",
      "Kecamatan yang dipilih tidak ditemukan.",
    );
  }

  const desa = findDesa(input.kecamatanKode, input.desaNama);
  const token = randomToken(24);
  const nikEnc = encryptNik(input.nik);
  const nikMasked = maskNik(input.nik);
  const noHp = normalizeNoHp(input.noHp);
  const userAgent = meta.userAgent?.slice(0, 255) ?? null;

  const createOnce = () =>
    prisma.$transaction(
      async (tx) => {
        // Reservasi kuota atomik: tidak mungkin melebihi kuota walau
        // ada banyak request bersamaan.
        const reserved = await tx.$executeRaw`
          UPDATE "CabangLomba"
          SET "terpakai" = "terpakai" + 1
          WHERE "id" = ${input.cabangId}
            AND "aktif" = 1
            AND "terpakai" < "kuota"
        `;

        if (reserved === 0) {
          throw new PendaftaranError(
            "KUOTA_PENUH",
            `Kuota cabang ${cabang.nama} sudah penuh. Silakan pilih cabang lain.`,
          );
        }

        const row = await tx.pendaftaran.create({
          data: {
            // placeholder unik, langsung diganti nomor pendaftaran di bawah
            kode: `tmp-${randomToken(12)}`,
            token,
            idempotencyKey: meta.idempotencyKey,
            nikHash,
            nikEnc,
            nikMasked,
            nama: input.nama,
            jenisKelamin: input.jenisKelamin,
            tempatLahir: input.tempatLahir,
            tanggalLahir: new Date(`${input.tanggalLahir}T00:00:00+07:00`),
            noHp,
            email: input.email?.trim() ? input.email.trim() : null,
            alamat: input.alamat,
            kecamatanKode: kecamatan.kode,
            kecamatanNama: kecamatan.nama,
            desaKode: desa?.kode ?? null,
            desaNama: desa?.nama ?? input.desaNama,
            desaManual: !desa,
            sekolah: input.sekolah?.trim() ? input.sekolah.trim() : null,
            cabangId: input.cabangId,
            ipHash: meta.ipHash,
            userAgent,
          },
          select: { id: true, token: true, nama: true },
        });

        const kode = formatKodePendaftaran(row.id);
        await tx.pendaftaran.update({
          where: { id: row.id },
          data: { kode },
        });

        return { kode, token: row.token, nama: row.nama };
      },
      { maxWait: 10_000, timeout: 20_000 },
    );

  try {
    return await createOnce();
  } catch (error) {
    if (error instanceof PendaftaranError) throw error;

    if (isUniqueViolation(error)) {
      const target = uniqueTarget(error);
      if (target.includes("idempotencyKey")) {
        const existing = await findExistingByIdempotencyKey(
          meta.idempotencyKey,
        );
        if (existing) return existing;
      }
      if (target.includes("nikHash")) {
        const existing = await findExistingByNik(nikHash);
        throw new PendaftaranError(
          "NIK_TERDAFTAR",
          existing
            ? `NIK ini sudah digunakan untuk mendaftar cabang ${existing.cabang.nama}. Satu NIK hanya boleh mendaftar satu cabang lomba.`
            : "NIK ini sudah terdaftar.",
        );
      }
    }

    // Turso/SQLite bisa mengalami write conflict saat ramai; coba sekali lagi.
    const message = error instanceof Error ? error.message : String(error);
    if (/SQLITE_BUSY|database is locked|write conflict/i.test(message)) {
      return createOnce();
    }

    throw error;
  }
}
