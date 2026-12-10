import { createHmac, timingSafeEqual } from "node:crypto";

import { getServerEnv } from "./env";

const MIN_AGE_MS = 3_000; // isi form minimal 3 detik
const MAX_AGE_MS = 2 * 60 * 60 * 1000; // token kedaluwarsa 2 jam

/**
 * Token HMAC bertanda waktu. Membantu menyaring bot sederhana yang langsung
 * mengirim POST tanpa pernah merender form.
 */
export function signFormToken(now = Date.now()) {
  const env = getServerEnv();
  const ts = String(now);
  const sig = createHmac("sha256", env.NIK_HASH_PEPPER)
    .update(`form:${ts}`)
    .digest("base64url");
  return `${ts}.${sig}`;
}

export type FormTokenResult =
  | { ok: true }
  | { ok: false; reason: "malformed" | "invalid" | "too-fast" | "expired" };

export function verifyFormToken(
  token: string | undefined,
  now = Date.now(),
): FormTokenResult {
  if (!token) return { ok: false, reason: "malformed" };
  const [ts, sig] = token.split(".");
  if (!ts || !sig || !/^\d+$/.test(ts)) return { ok: false, reason: "malformed" };

  const env = getServerEnv();
  const expected = createHmac("sha256", env.NIK_HASH_PEPPER)
    .update(`form:${ts}`)
    .digest("base64url");

  const given = Buffer.from(sig);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return { ok: false, reason: "invalid" };
  }

  const issuedAt = Number(ts);
  const age = now - issuedAt;
  if (age < MIN_AGE_MS) return { ok: false, reason: "too-fast" };
  if (age > MAX_AGE_MS) return { ok: false, reason: "expired" };
  return { ok: true };
}
