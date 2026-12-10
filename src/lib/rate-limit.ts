import { prisma } from "./db";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

/**
 * Fixed-window rate limit yang disimpan di database.
 * Aman untuk Vercel/serverless karena tidak bergantung pada memori proses.
 * Jika tabel bermasalah, request tidak diblokir (fail-open) agar pendaftar
 * yang sah tidak ikut terdampak — validasi utama tetap di Turnstile + unique NIK.
 */
export async function consumeRateLimit(
  bucket: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const expiresAt = new Date(windowStart + windowMs);
  const key = `${bucket}:${windowStart}`;

  try {
    const row = await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, expiresAt },
      update: { count: { increment: 1 } },
    });

    // Bersihkan baris lama sekali-sekali tanpa query tambahan di setiap request.
    if (Math.random() < 0.02) {
      await prisma.rateLimit
        .deleteMany({ where: { expiresAt: { lt: new Date(now) } } })
        .catch(() => undefined);
    }

    return {
      allowed: row.count <= limit,
      remaining: Math.max(0, limit - row.count),
      retryAfterSeconds: Math.max(
        0,
        Math.ceil((expiresAt.getTime() - now) / 1000),
      ),
    };
  } catch (error) {
    console.error("[rate-limit] gagal mencatat rate limit", error);
    return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  }
}
