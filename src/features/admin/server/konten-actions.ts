"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/admin-auth";
import {
  identitasSitusSchema,
  landingContentSchema,
} from "@/features/landing/schema";
import { simpanIdentitasSitus, simpanKontenLanding } from "@/lib/konten";

export type KontenFormState = {
  error?: string;
  success?: string;
};

function parseJson(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function saveKontenAction(
  _prev: KontenFormState,
  formData: FormData,
): Promise<KontenFormState> {
  await requireAdmin();

  const konten = landingContentSchema.safeParse(
    parseJson(formData.get("konten")),
  );
  const identitas = identitasSitusSchema.safeParse(
    parseJson(formData.get("identitas")),
  );

  if (!konten.success) {
    return {
      error:
        konten.error.issues[0]?.message ?? "Konten landing tidak valid.",
    };
  }

  if (!identitas.success) {
    return {
      error:
        identitas.error.issues[0]?.message ?? "Identitas situs tidak valid.",
    };
  }

  await simpanKontenLanding(konten.data);
  await simpanIdentitasSitus(identitas.data);

  revalidatePath("/", "layout");
  revalidatePath("/admin/konten");

  return {
    success: "Konten landing berhasil disimpan dan sudah ditayangkan.",
  };
}
