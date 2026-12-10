import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Users,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { getDashboardData } from "@/features/admin/server/dashboard";
import { formatAngka, formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  robots: { index: false, follow: false },
};

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const toneClass = {
    default: "bg-primary-soft text-primary",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
  }[tone];

  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            {formatAngka(value)}
          </p>
          {hint && (
            <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toneClass}`}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function ProgressBar({
  value,
  total,
  className,
}: {
  value: number;
  total: number;
  className?: string;
}) {
  const percent = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-muted ${className ?? ""}`}>
      <div
        className="h-full rounded-full bg-primary"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default async function AdminDashboardPage() {
  const data = await getDashboardData();
  const maxTren = Math.max(1, ...data.tren.map((item) => item.jumlah));
  const persenKuota =
    data.totalKuota > 0
      ? Math.round((data.totalTerpakai / data.totalKuota) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Ringkasan"
        title="Dashboard"
        description="Pantau pendaftar, kuota, dan progres daftar ulang peserta MTQ."
        action={
          <Button asChild>
            <Link href="/admin/pendaftar">
              Kelola Pendaftar
              <ArrowUpRight />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total pendaftar"
          value={data.total}
          hint={`${data.hariIni} mendaftar hari ini`}
          icon={Users}
        />
        <StatCard
          label="Terverifikasi"
          value={data.terverifikasi}
          hint="Data sudah diperiksa panitia"
          icon={ClipboardCheck}
          tone="success"
        />
        <StatCard
          label="Ditolak"
          value={data.ditolak}
          hint="Pendaftaran tidak valid"
          icon={XCircle}
          tone="danger"
        />
        <StatCard
          label="Sudah daftar ulang"
          value={data.sudahDaftarUlang}
          hint="Peserta hadir / konfirmasi ulang"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Belum daftar ulang"
          value={data.belumDaftarUlang}
          hint="Perlu ditindaklanjuti"
          icon={ClipboardList}
          tone="warning"
        />
        <StatCard
          label="Pendaftar hari ini"
          value={data.hariIni}
          hint={formatTanggal(new Date(), {
            dateStyle: "long",
            timeZone: "Asia/Jakarta",
          })}
          icon={CalendarDays}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Penggunaan kuota</CardTitle>
            <Badge variant={persenKuota >= 100 ? "destructive" : "outline"}>
              {persenKuota}% terisi
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-muted/60 px-3 py-3">
                <p className="text-lg font-bold text-foreground">
                  {formatAngka(data.totalKuota)}
                </p>
                <p className="text-[11px] text-muted-foreground">Total kuota</p>
              </div>
              <div className="rounded-xl bg-primary-soft px-3 py-3">
                <p className="text-lg font-bold text-primary">
                  {formatAngka(data.totalTerpakai)}
                </p>
                <p className="text-[11px] text-muted-foreground">Terpakai</p>
              </div>
              <div className="rounded-xl bg-muted/60 px-3 py-3">
                <p className="text-lg font-bold text-foreground">
                  {formatAngka(data.totalSisa)}
                </p>
                <p className="text-[11px] text-muted-foreground">Sisa</p>
              </div>
            </div>
            <ProgressBar
              value={data.totalTerpakai}
              total={data.totalKuota}
              className="h-2"
            />

            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Per kategori
              </p>
              {data.perKategori.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">
                      {item.nama}
                      <span className="ml-1.5 font-normal text-muted-foreground">
                        ({item.jumlahCabang} cabang)
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      {formatAngka(item.terpakai)} / {formatAngka(item.kuota)}
                    </span>
                  </div>
                  <ProgressBar value={item.terpakai} total={item.kuota} />
                </div>
              ))}
              {data.perKategori.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Belum ada kategori lomba.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pendaftaran 14 hari terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-44 items-end gap-1.5">
              {data.tren.map((item) => (
                <div
                  key={item.tanggal}
                  className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                  title={`${item.label}: ${item.jumlah} pendaftar`}
                >
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {item.jumlah > 0 ? item.jumlah : ""}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-primary/80 transition-colors group-hover:bg-primary"
                    style={{
                      height: `${Math.max(4, (item.jumlah / maxTren) * 100)}%`,
                    }}
                  />
                  <span className="text-[9px] text-muted-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Progres per cabang</CardTitle>
            <Link
              href="/admin/cabang"
              className="text-xs font-medium text-primary hover:underline"
            >
              Atur kuota
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.perCabang.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-foreground">
                    {item.nama}
                    {!item.aktif && (
                      <span className="ml-1.5 font-normal text-muted-foreground">
                        (nonaktif)
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    {formatAngka(item.terpakai)} / {formatAngka(item.kuota)}
                  </span>
                </div>
                <ProgressBar value={item.terpakai} total={item.kuota} />
              </div>
            ))}
            {data.perCabang.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Belum ada cabang lomba.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Pendaftar terbaru</CardTitle>
            <Link
              href="/admin/pendaftar"
              className="text-xs font-medium text-primary hover:underline"
            >
              Lihat semua
            </Link>
          </CardHeader>
          <CardContent className="space-y-1">
            {data.terbaru.map((item) => (
              <Link
                key={item.id}
                href={`/admin/pendaftar/${item.id}`}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.nama}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {item.kode} · {item.cabang}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant={item.daftarUlang ? "success" : "warning"}>
                    {item.daftarUlang ? "Sudah" : "Belum"}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {formatTanggal(item.createdAt, {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                </div>
              </Link>
            ))}
            {data.terbaru.length === 0 && (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                Belum ada pendaftar.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
