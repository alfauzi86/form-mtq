import type { Metadata } from "next";
import { CalendarClock, ShieldCheck, Ticket } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { kegiatan } from "@/config/kegiatan";
import { PendaftaranForm } from "@/features/pendaftaran/components/pendaftaran-form";
import { getCabangAktif } from "@/features/pendaftaran/server/cabang";
import { getTurnstileSiteKey } from "@/lib/env";
import { signFormToken } from "@/lib/form-token";
import { formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pendaftaran Peserta",
  description:
    "Formulir pendaftaran peserta MTQ Kabupaten Kediri. Satu NIK untuk satu cabang lomba.",
  robots: { index: true, follow: true },
};

export default async function PendaftaranPage() {
  const [cabang, formToken, siteKey] = await Promise.all([
    getCabangAktif(),
    Promise.resolve(signFormToken()),
    Promise.resolve(getTurnstileSiteKey()),
  ]);

  const semuaPenuh = cabang.every((item) => item.penuh);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          Formulir pendaftaran
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Pendaftaran Peserta MTQ {kegiatan.tahun}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Lengkapi data di bawah ini dengan benar. Setelah submit, Anda akan
          mendapatkan nomor pendaftaran dan bukti pendaftaran dalam format PDF.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <CalendarClock className="size-3.5 text-primary" />
            Batas pendaftaran{" "}
            {formatTanggal(kegiatan.pendaftaranDitutup, { dateStyle: "long" })}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Ticket className="size-3.5 text-primary" />
            Gratis, tanpa biaya pendaftaran
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            1 NIK = 1 cabang lomba
          </span>
        </div>
      </div>

      {semuaPenuh ? (
        <Alert variant="error" className="mt-8">
          <span>
            Seluruh cabang lomba sudah mencapai kuota. Pendaftaran ditutup.
            Silakan hubungi panitia untuk informasi lebih lanjut.
          </span>
        </Alert>
      ) : (
        <div className="mt-8">
          <PendaftaranForm
            cabang={cabang}
            formToken={formToken}
            siteKey={siteKey}
          />
        </div>
      )}
    </div>
  );
}
