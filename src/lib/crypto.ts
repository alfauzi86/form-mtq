import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

import { getServerEnv } from "./env";

/**
 * Hash NIK dengan pepper. Dipakai sebagai unique key di database sehingga
 * NIK asli tidak pernah menjadi kunci pencarian.
 */
export function hashNik(nik: string) {
  const env = getServerEnv();
  return createHash("sha256")
    .update(`${env.NIK_HASH_PEPPER}:nik:${nik}`)
    .digest("hex");
}

/** Hash IP untuk kebutuhan rate limit & audit tanpa menyimpan IP mentah. */
export function hashIp(ip: string) {
  const env = getServerEnv();
  return createHash("sha256")
    .update(`${env.NIK_HASH_PEPPER}:ip:${ip}`)
    .digest("hex")
    .slice(0, 40);
}

/** Tampilkan NIK secara tersamarkan, mis. 3506********1234. */
export function maskNik(nik: string) {
  if (nik.length < 8) return "********";
  return `${nik.slice(0, 4)}${"*".repeat(nik.length - 8)}${nik.slice(-4)}`;
}

export function encryptNik(nik: string) {
  const env = getServerEnv();
  const key = Buffer.from(env.NIK_ENC_KEY, "base64");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(nik, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptNik(payload: string) {
  const env = getServerEnv();
  const key = Buffer.from(env.NIK_ENC_KEY, "base64");
  const raw = Buffer.from(payload, "base64");
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const encrypted = raw.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");
}

/** Token acak untuk akses halaman sukses & PDF (tidak bisa ditebak). */
export function randomToken(bytes = 24) {
  return randomBytes(bytes).toString("base64url");
}
