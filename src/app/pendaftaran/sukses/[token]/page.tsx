import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Download,
  Home,
  Info,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { kegiatan } from "@/config/kegiatan";
import { PrintButton } from "@/features/pendaftaran/components/print-button";
import { getPendaftaranByToken } from "@/features/pendaftaran/server/queries";
import { formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pendaftaran Berhasil",
  robots: { index: false, follow: false },
};

export default async function SuksesPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const pendaftaran = await getPendaftaranByToken(token);

  if (!pendaftaran) notFound();

  const rows = [
    { label: "Nama lengkap", value: pendaftaran.nama },
    { label: "NIK", value: pendaftaran.nikMasked },
    {
      label: "Jenis kelamin",
      value: pendaftaran.jenisKelamin === "P" ? "Perempuan" : "Laki-laki",
    },
    {
      label: "Tempat, tanggal lahir",
      value: `${pendaftaran.tempatLahir}, ${formatTanggal(pendaftaran.tanggalLahir, { dateStyle: "long" })}`,
    },
    { label: "No. HP/WhatsApp", value: pendaftaran.noHp },
    {
      label: "Alamat",
      value: `${pendaftaran.alamat}, ${pendaftaran.desaNama}, Kec. ${pendaftaran.kecamatanNama}`,
    },
    { label: "Cabang lomba", value: pendaftaran.cabangNama },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="no-print flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <CheckCircle2 className="size-9" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Pendaftaran berhasil!
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Terima kasih, {pendaftaran.nama}. Data Anda sudah kami terima. Simpan
          halaman ini dan unduh bukti pendaftaran di bawah.
        </p>
      </div>

      {/* Kartu bukti pendaftaran — aman untuk di-screenshot */}
      <article className="relative mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-lg print:border-0 print:shadow-none">
        <header className="bg-hero-pattern px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-white/70 uppercase">
                Bukti pendaftaran
              </p>
              <p className="mt-1 text-sm font-semibold">
                {kegiatan.nama} {kegiatan.tahun}
              </p>
              <p className="text-xs text-white/70">
                Tingkat {kegiatan.tingkat}
              </p>
            </div>
            <Badge variant="gold" className="border-white/20 bg-white/15 text-white">
              <ShieldCheck className="size-3" />
              {pendaftaran.status}
            </Badge>
          </div>

          <div className="mt-5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-white/60 uppercase">
              Nomor pendaftaran
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-white sm:text-3xl">
              {pendaftaran.kode}
            </p>
          </div>
        </header>

        <div className="px-6 py-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">
              <Ticket className="size-3" />
              {pendaftaran.cabangNama}
            </Badge>
            <Badge variant="outline">
              Didaftarkan{" "}
              {formatTanggal(pendaftaran.createdAt, { dateStyle: "medium" })}
            </Badge>
          </div>

          <dl className="mt-5 divide-y divide-border text-sm">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid gap-1 py-2.5 sm:grid-cols-[160px_1fr] sm:gap-4"
              >
                <dt className="text-xs font-medium text-muted-foreground sm:text-sm">
                  {row.label}
                </dt>
                <dd className="text-sm font-medium text-foreground">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 flex items-start gap-2 rounded-xl bg-muted px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Tautan halaman ini bersifat rahasia. Jangan bagikan tautan atau
              screenshot kepada orang lain. Panitia tidak pernah meminta
              pembayaran atas nama pendaftaran.
            </span>
          </p>
        </div>

        <div className="border-t border-dashed border-border px-6 py-4">
          <p className="text-center font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            {pendaftaran.kode} · {kegiatan.singkatan} {kegiatan.tahun}
          </p>
        </div>
      </article>

      <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="flex-1">
          <a href={`/api/pendaftaran/${token}/pdf`} download>
            <Download />
            Unduh Bukti PDF
          </a>
        </Button>
        <PrintButton />
        <Button asChild variant="ghost" size="lg">
          <Link href="/">
            <Home />
            Beranda
          </Link>
        </Button>
      </div>

      <p className="no-print mt-5 text-center text-xs leading-relaxed text-muted-foreground">
        Simpan nomor pendaftaran Anda. Jika ada kendala, hubungi panitia dengan
        menyertakan nomor tersebut.
      </p>
    </div>
  );
}
