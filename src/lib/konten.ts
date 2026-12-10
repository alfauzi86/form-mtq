import { prisma } from "./db";
import {
  identitasSitusDefaults,
  landingContentDefaults,
} from "@/features/landing/content";
import {
  identitasSitusSchema,
  landingContentSchema,
  type IdentitasSitus,
  type LandingContent,
} from "@/features/landing/schema";

export const KONTEN_LANDING_KEY = "konten_landing";
export const IDENTITAS_SITUS_KEY = "identitas_situs";

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function getLandingContent(): Promise<LandingContent> {
  try {
    const row = await prisma.pengaturan.findUnique({
      where: { key: KONTEN_LANDING_KEY },
      select: { value: true },
    });
    if (!row) return landingContentDefaults;

    const parsed = landingContentSchema.safeParse(parseJson(row.value));
    return parsed.success ? parsed.data : landingContentDefaults;
  } catch {
    return landingContentDefaults;
  }
}

export async function getIdentitasSitus(): Promise<IdentitasSitus> {
  try {
    const row = await prisma.pengaturan.findUnique({
      where: { key: IDENTITAS_SITUS_KEY },
      select: { value: true },
    });
    if (!row) return identitasSitusDefaults;

    const parsed = identitasSitusSchema.safeParse(parseJson(row.value));
    return parsed.success ? parsed.data : identitasSitusDefaults;
  } catch {
    return identitasSitusDefaults;
  }
}

export async function simpanKontenLanding(konten: LandingContent) {
  await prisma.pengaturan.upsert({
    where: { key: KONTEN_LANDING_KEY },
    create: { key: KONTEN_LANDING_KEY, value: JSON.stringify(konten) },
    update: { value: JSON.stringify(konten) },
  });
}

export async function simpanIdentitasSitus(identitas: IdentitasSitus) {
  await prisma.pengaturan.upsert({
    where: { key: IDENTITAS_SITUS_KEY },
    create: { key: IDENTITAS_SITUS_KEY, value: JSON.stringify(identitas) },
    update: { value: JSON.stringify(identitas) },
  });
}
