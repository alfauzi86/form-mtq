"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  clearAdminSession,
  getAdminSession,
  hashPassword,
  startAdminSession,
  verifyPassword,
} from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

export type LoginState = { error?: string; username?: string };
export type PasswordState = { error?: string; success?: string };

const LOGIN_WINDOW_MS = 15 * 60_000;
const LOGIN_LIMIT = 6;

function safeNext(value: string) {
  if (!value.startsWith("/admin") || value.startsWith("//")) {
    return "/admin";
  }
  if (value.startsWith("/admin/login")) return "/admin";
  return value;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!username || !password) {
    return { error: "Lengkapi username dan password.", username };
  }

  const headerStore = await headers();
  const ip = getClientIp(headerStore);
  const limit = await consumeRateLimit(
    `admin-login:${ip}`,
    LOGIN_LIMIT,
    LOGIN_WINDOW_MS,
  );

  if (!limit.allowed) {
    return {
      error:
        "Terlalu banyak percobaan login. Silakan coba lagi beberapa menit lagi.",
      username,
    };
  }

  const admin = await prisma.admin.findUnique({ where: { username } });
  const cocok = admin
    ? await verifyPassword(password, admin.passwordHash)
    : false;

  if (!admin || !cocok) {
    return { error: "Username atau password salah.", username };
  }

  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });
  await startAdminSession(admin);

  redirect(next);
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current || !next || !confirm) {
    return { error: "Lengkapi semua kolom password." };
  }
  if (next.length < 10) {
    return { error: "Password baru minimal 10 karakter." };
  }
  if (next !== confirm) {
    return { error: "Konfirmasi password baru tidak sama." };
  }
  if (next === current) {
    return { error: "Password baru harus berbeda dari password lama." };
  }

  const admin = await prisma.admin.findUnique({
    where: { id: session.adminId },
  });
  if (!admin || !(await verifyPassword(current, admin.passwordHash))) {
    return { error: "Password lama salah." };
  }

  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: {
      passwordHash: await hashPassword(next),
      passwordUpdatedAt: new Date(),
    },
  });

  await startAdminSession(updated);
  return { success: "Password berhasil diperbarui." };
}
