import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "./db";
import { getServerEnv } from "./env";

export { hashPassword, verifyPassword } from "./password";

// ---------------------------------------------------------------------------
// Sesi: cookie bertanda tangan HMAC (stateless, tetap divalidasi ke database
// agar sesi lama mati ketika password diganti).
// ---------------------------------------------------------------------------

export const ADMIN_COOKIE = "mtq_admin";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

type SessionPayload = {
  sub: number;
  u: string;
  pwdAt: number;
  exp: number;
};

export type AdminSession = {
  adminId: number;
  username: string;
};

type AdminLike = {
  id: number;
  username: string;
  passwordUpdatedAt: Date;
};

export function createSessionToken(admin: AdminLike) {
  const payload: SessionPayload = {
    sub: admin.id,
    u: admin.username,
    pwdAt: admin.passwordUpdatedAt.getTime(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", getServerEnv().ADMIN_SESSION_SECRET)
    .update(body)
    .digest("base64url");
  return `${body}.${signature}`;
}

function parseSessionToken(token: string): SessionPayload | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = createHmac("sha256", getServerEnv().ADMIN_SESSION_SECRET)
    .update(body)
    .digest();
  const given = Buffer.from(signature, "base64url");
  if (
    given.length !== expected.length ||
    !timingSafeEqual(given, expected)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as SessionPayload;

    if (
      typeof payload.sub !== "number" ||
      typeof payload.u !== "string" ||
      typeof payload.pwdAt !== "number" ||
      typeof payload.exp !== "number" ||
      payload.exp < Date.now()
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function startAdminSession(admin: AdminLike) {
  const token = createSessionToken(admin);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + SESSION_TTL_MS),
    priority: "high",
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  const payload = parseSessionToken(token);
  if (!payload) return null;

  const admin = await prisma.admin.findUnique({
    where: { id: payload.sub },
    select: { id: true, username: true, passwordUpdatedAt: true },
  });

  if (!admin) return null;
  if (admin.username !== payload.u) return null;
  if (admin.passwordUpdatedAt.getTime() !== payload.pwdAt) return null;

  return { adminId: admin.id, username: admin.username };
}

/** Untuk Server Component / layout: redirect ke login jika belum masuk. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
