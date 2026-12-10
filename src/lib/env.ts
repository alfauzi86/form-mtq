import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production";

// Kunci testing resmi Cloudflare Turnstile: selalu lolos, hanya untuk lokal.
const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

// Nilai fallback HANYA untuk pengembangan lokal. Di produksi env wajib diisi
// supaya data NIK tidak pernah disimpan dengan kunci bawaan.
const DEV_NIK_HASH_PEPPER =
  "dev-only-pepper-jangan-dipakai-di-produksi-0123456789";
const DEV_NIK_ENC_KEY = "ZGV2LW9ubHktZW5jcnlwdGlvbi1rZXktMzJieXRlcyE=";
const DEV_ADMIN_SESSION_SECRET =
  "dev-only-admin-session-secret-0123456789abcdef";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1).default("file:./prisma/dev.db"),
  TURSO_AUTH_TOKEN: z.string().optional(),
  APP_URL: z.url().default("http://localhost:3000"),
  TURNSTILE_SECRET_KEY: z.string().min(1).default(TURNSTILE_TEST_SECRET),
  NIK_HASH_PEPPER: z
    .string()
    .min(32, "NIK_HASH_PEPPER minimal 32 karakter")
    .default(DEV_NIK_HASH_PEPPER),
  NIK_ENC_KEY: z.string().default(DEV_NIK_ENC_KEY),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(32, "ADMIN_SESSION_SECRET minimal 32 karakter")
    .default(DEV_ADMIN_SESSION_SECRET),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    TURSO_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN,
    APP_URL: process.env.APP_URL,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    NIK_HASH_PEPPER: process.env.NIK_HASH_PEPPER,
    NIK_ENC_KEY: process.env.NIK_ENC_KEY,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  });

  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Konfigurasi environment tidak valid:\n${detail}`);
  }

  if (isProduction) {
    const missing = [
      ["NIK_HASH_PEPPER", parsed.data.NIK_HASH_PEPPER === DEV_NIK_HASH_PEPPER],
      ["NIK_ENC_KEY", parsed.data.NIK_ENC_KEY === DEV_NIK_ENC_KEY],
      [
        "ADMIN_SESSION_SECRET",
        parsed.data.ADMIN_SESSION_SECRET === DEV_ADMIN_SESSION_SECRET,
      ],
    ]
      .filter(([, isDefault]) => isDefault)
      .map(([name]) => name);

    if (missing.length > 0) {
      throw new Error(
        `Env ${missing.join(", ")} masih memakai nilai default pengembangan. Isi nilai acak sebelum deploy.`,
      );
    }
  }

  const keyBytes = Buffer.from(parsed.data.NIK_ENC_KEY, "base64");
  if (keyBytes.length !== 32) {
    throw new Error(
      "NIK_ENC_KEY harus 32 byte dalam base64 (node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\")",
    );
  }

  cached = parsed.data;
  return cached;
}

export function getTurnstileSiteKey() {
  return (
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ??
    "1x00000000000000000000AA"
  );
}
