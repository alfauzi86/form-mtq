import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { getAdminSession } from "@/lib/admin-auth";
import { LoginForm } from "@/features/admin/components/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const { next } = await searchParams;
  const nextUrl = next?.startsWith("/admin") ? next : "/admin";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hero-pattern px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-24 size-[420px] rounded-full border border-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[380px] rounded-full border border-white/10"
      />

      <div className="relative w-full max-w-md">
        <div className="mb-5 text-center text-white">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <ShieldCheck className="size-6" />
          </span>
          <h1 className="mt-3 text-xl font-bold tracking-tight">
            Panel Admin MTQ
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Masuk untuk mengelola pendaftaran dan konten.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-7">
          <LoginForm next={nextUrl} />
          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
            Hanya satu akun admin. Hubungi pengelola sistem jika lupa password.
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke halaman pendaftaran
          </Link>
        </div>
      </div>
    </main>
  );
}
