import { NextResponse } from "next/server";

import {
  PendaftaranError,
  submitPendaftaran,
} from "@/features/pendaftaran/server/submit";
import { submissionSchema } from "@/features/pendaftaran/schemas";
import { hashIp } from "@/lib/crypto";
import { verifyFormToken } from "@/lib/form-token";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp, isJsonRequest, isSameOrigin } from "@/lib/request";
import { verifyTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32_000;

function json(
  body: Record<string, unknown>,
  status = 200,
  headers?: Record<string, string>,
) {
  return NextResponse.json(body, {
    status,
    headers: { "cache-control": "no-store", ...headers },
  });
}

export async function POST(request: Request) {
  // 1. Tolak request lintas situs (CSRF) dan tipe konten yang tidak sesuai.
  if (!isSameOrigin(request)) {
    return json({ ok: false, message: "Permintaan tidak diizinkan." }, 403);
  }
  if (!isJsonRequest(request)) {
    return json(
      { ok: false, message: "Format permintaan tidak didukung." },
      415,
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return json({ ok: false, message: "Data terlalu besar." }, 413);
  }

  const ip = getClientIp(request.headers);

  // 2. Batasi percobaan submit per IP (tetap bekerja di serverless).
  const limitMenit = await consumeRateLimit(`submit:${ip}`, 8, 10 * 60_000);
  if (!limitMenit.allowed) {
    return json(
      {
        ok: false,
        message:
          "Terlalu banyak percobaan pendaftaran. Silakan coba lagi beberapa menit lagi.",
      },
      429,
      { "retry-after": String(limitMenit.retryAfterSeconds) },
    );
  }

  const limitJam = await consumeRateLimit(`submit-hourly:${ip}`, 30, 3_600_000);
  if (!limitJam.allowed) {
    return json(
      {
        ok: false,
        message:
          "Batas percobaan pendaftaran tercapai. Hubungi panitia jika membutuhkan bantuan.",
      },
      429,
      { "retry-after": String(limitJam.retryAfterSeconds) },
    );
  }

  // 3. Baca & validasi body.
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, message: "Data terlalu besar." }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, message: "Data tidak valid." }, 400);
  }

  const parsed = submissionSchema.safeParse(payload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return json(
      {
        ok: false,
        message: issue?.message ?? "Periksa kembali data pendaftaran Anda.",
        field: issue?.path.join("."),
      },
      422,
    );
  }
  const input = parsed.data;

  // 4. Honeypot harus kosong (diisi hanya oleh bot).
  if (input.website) {
    return json({ ok: false, message: "Permintaan tidak valid." }, 400);
  }

  // 5. Token form bertanda tangan (min. waktu isi, kedaluwarsa).
  const formToken = verifyFormToken(input.formToken);
  if (!formToken.ok) {
    return json(
      {
        ok: false,
        message:
          formToken.reason === "too-fast"
            ? "Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda."
            : "Sesi formulir sudah kedaluwarsa. Muat ulang halaman lalu isi kembali.",
      },
      400,
    );
  }

  // 6. Verifikasi Turnstile di server (wajib).
  const turnstile = await verifyTurnstile(input.turnstileToken, ip);
  if (!turnstile.success) {
    return json(
      {
        ok: false,
        message:
          "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.",
      },
      400,
    );
  }

  // 7. Simpan pendaftaran + reservasi kuota secara atomik.
  try {
    const result = await submitPendaftaran(input, {
      ipHash: hashIp(ip),
      userAgent: request.headers.get("user-agent"),
      idempotencyKey: input.idempotencyKey,
    });

    return json({ ok: true, token: result.token, kode: result.kode }, 201);
  } catch (error) {
    if (error instanceof PendaftaranError) {
      const status = error.code === "CABANG_TIDAK_ADA" ? 400 : 409;
      return json(
        { ok: false, message: error.message, code: error.code },
        status,
      );
    }

    console.error("[pendaftaran] gagal menyimpan", error);
    return json(
      {
        ok: false,
        message:
          "Terjadi kesalahan pada server. Silakan coba lagi beberapa saat lagi.",
      },
      500,
    );
  }
}
