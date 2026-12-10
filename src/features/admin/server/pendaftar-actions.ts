"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

const STATUS_VALUES = ["TERDAFTAR", "TERVERIFIKASI", "DITOLAK"] as const;
type StatusValue = (typeof STATUS_VALUES)[number];

export type PendaftarActionState = {
  error?: string;
  success?: string;
};

function revalidatePendaftar(id?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/pendaftar");
  if (id) revalidatePath(`/admin/pendaftar/${id}`);
}

function toId(value: FormDataEntryValue | null) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function toggleDaftarUlangAction(formData: FormData) {
  await requireAdmin();

  const id = toId(formData.get("id"));
  if (!id) redirect("/admin/pendaftar?error=Data+tidak+valid");

  const current = await prisma.pendaftaran.findUnique({
    where: { id },
    select: { daftarUlang: true },
  });
  if (!current) redirect("/admin/pendaftar?error=Pendaftar+tidak+ditemukan");

  await prisma.pendaftaran.update({
    where: { id },
    data: {
      daftarUlang: !current.daftarUlang,
      daftarUlangAt: current.daftarUlang ? null : new Date(),
    },
  });

  revalidatePendaftar(id);
  redirect(
    `/admin/pendaftar/${id}?pesan=${encodeURIComponent(
      current.daftarUlang
        ? "Status daftar ulang dibatalkan."
        : "Pendaftar ditandai sudah daftar ulang.",
    )}`,
  );
}

export async function toggleDaftarUlangFromListAction(formData: FormData) {
  await requireAdmin();

  const id = toId(formData.get("id"));
  if (!id) redirect("/admin/pendaftar?error=Data+tidak+valid");

  const current = await prisma.pendaftaran.findUnique({
    where: { id },
    select: { daftarUlang: true },
  });
  if (!current) redirect("/admin/pendaftar?error=Pendaftar+tidak+ditemukan");

  await prisma.pendaftaran.update({
    where: { id },
    data: {
      daftarUlang: !current.daftarUlang,
      daftarUlangAt: current.daftarUlang ? null : new Date(),
    },
  });

  revalidatePendaftar(id);
  redirect("/admin/pendaftar?pesan=Status+daftar+ulang+diperbarui.");
}

export async function setStatusAction(formData: FormData) {
  await requireAdmin();

  const id = toId(formData.get("id"));
  const status = String(formData.get("status") ?? "") as StatusValue;
  if (!id || !STATUS_VALUES.includes(status)) {
    redirect("/admin/pendaftar?error=Data+tidak+valid");
  }

  await prisma.pendaftaran.update({
    where: { id },
    data: { status },
  });

  revalidatePendaftar(id);
  redirect(
    `/admin/pendaftar/${id}?pesan=${encodeURIComponent(
      "Status verifikasi diperbarui.",
    )}`,
  );
}
