import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import {
  DaftarUlangBadge,
  StatusBadge,
} from "@/features/admin/components/status-badge";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import {
  setStatusAction,
  toggleDaftarUlangAction,
} from "@/features/admin/server/pendaftar-actions";
import { getPendaftarDetail } from "@/features/admin/server/pendaftar";
import { jenisKelaminLabel } from "@/features/pendaftaran/schemas";
import { formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Pendaftar",
  robots: { index: false, follow: false },
};

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border/60 py-2.5 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <dt className="text-xs text-muted-foreground sm:w-40 sm:shrink-0">
        {label}
      </dt>
      <dd className="text-sm font-medium text-foreground sm:text-right">
        {value}
      </dd>
    </div>
  );
}

export default async function AdminPendaftarDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string }>;
}) {
  const [idParam, query] = await Promise.all([params, searchParams]);
  const row = await getPendaftarDetail(Number(idParam.id));

  if (!row) notFound();

  const pesan = Array.isArray(query.pesan) ? query.pesan[0] : query.pesan;

  return (
    <div className="space-y-5">
      <Link
        href="/admin/pendaftar"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Kembali ke daftar pendaftar
      </Link>

      <AdminPageHeader
        eyebrow={`${row.kode} · ${row.cabangKode}`}
        title={row.nama}
        description={`Terdaftar ${formatTanggal(row.createdAt, {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        })}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/api/pendaftaran/${row.token}/pdf`} target="_blank">
                <Download />
                Unduh PDF
              </Link>
            </Button>
            <form action={toggleDaftarUlangAction}>
              <input type="hidden" name="id" value={row.id} />
              <ConfirmButton
                message={
                  row.daftarUlang
                    ? `Batalkan status daftar ulang ${row.nama}?`
                    : `Tandai ${row.nama} sudah daftar ulang?`
                }
                variant={row.daftarUlang ? "outline" : "default"}
                size="default"
              >
                <CheckCircle2 />
                {row.daftarUlang ? "Batalkan daftar ulang" : "Tandai daftar ulang"}
              </ConfirmButton>
            </form>
          </div>
        }
      />

      {pesan && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{pesan}</span>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={row.status} />
        <DaftarUlangBadge sudah={row.daftarUlang} />
        {row.daftarUlangAt && (
          <span className="text-xs text-muted-foreground">
            Daftar ulang:{" "}
            {formatTanggal(row.daftarUlangAt, {
              dateStyle: "long",
              timeStyle: "short",
              timeZone: "Asia/Jakarta",
            })}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="size-4.5 text-primary" />
                Data peserta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <InfoRow label="Nama lengkap" value={row.nama} />
                <InfoRow label="NIK" value={row.nikMasked} />
                <InfoRow
                  label="Jenis kelamin"
                  value={
                    jenisKelaminLabel[row.jenisKelamin as "L" | "P"] ??
                    row.jenisKelamin
                  }
                />
                <InfoRow
                  label="Tempat, tanggal lahir"
                  value={`${row.tempatLahir}, ${formatTanggal(row.tanggalLahir, {
                    dateStyle: "long",
                  })}`}
                />
                <InfoRow label="Sekolah / instansi" value={row.sekolah || "-"} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="size-4.5 text-primary" />
                Alamat & kontak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <InfoRow label="Alamat" value={row.alamat} />
                <InfoRow
                  label="Kecamatan"
                  value={`${row.kecamatanNama} (${row.kecamatanKode})`}
                />
                <InfoRow
                  label="Desa / kelurahan"
                  value={
                    <>
                      {row.desaNama}
                      {row.desaManual && (
                        <Badge variant="outline" className="ml-2">
                          ditulis manual
                        </Badge>
                      )}
                    </>
                  }
                />
                <InfoRow
                  label="No. HP"
                  value={
                    <a
                      href={`tel:${row.noHp}`}
                      className="inline-flex items-center gap-1.5 hover:text-primary"
                    >
                      <Phone className="size-3.5" />
                      {row.noHp}
                    </a>
                  }
                />
                <InfoRow
                  label="Email"
                  value={
                    row.email ? (
                      <a
                        href={`mailto:${row.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-primary"
                      >
                        <Mail className="size-3.5" />
                        {row.email}
                      </a>
                    ) : (
                      "-"
                    )
                  }
                />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4.5 text-primary" />
                Cabang lomba
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <InfoRow label="Kategori" value={row.kategoriNama} />
                <InfoRow label="Cabang" value={row.cabangNama} />
                <InfoRow label="Kode cabang" value={row.cabangKode} />
                <InfoRow label="Nomor pendaftaran" value={row.kode} />
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verifikasi data</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={setStatusAction} className="space-y-3">
                <input type="hidden" name="id" value={row.id} />
                <Select name="status" defaultValue={row.status}>
                  <option value="TERDAFTAR">Terdaftar</option>
                  <option value="TERVERIFIKASI">Terverifikasi</option>
                  <option value="DITOLAK">Ditolak</option>
                </Select>
                <Button type="submit" size="sm" className="w-full">
                  Simpan status
                </Button>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Status verifikasi terpisah dari progres daftar ulang. Gunakan
                  tombol di atas untuk menandai peserta yang sudah hadir /
                  konfirmasi ulang.
                </p>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat waktu</CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <InfoRow
                  label="Didaftarkan"
                  value={formatTanggal(row.createdAt, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  })}
                />
                <InfoRow
                  label="Diperbarui"
                  value={formatTanggal(row.updatedAt, {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  })}
                />
                <InfoRow
                  label="Daftar ulang"
                  value={
                    row.daftarUlangAt
                      ? formatTanggal(row.daftarUlangAt, {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Jakarta",
                        })
                      : "Belum"
                  }
                />
              </dl>
            </CardContent>
          </Card>

          <Alert variant="info">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span className="text-xs leading-relaxed">
              NIK ditampilkan tersamarkan untuk melindungi data pribadi peserta.
            </span>
          </Alert>
        </div>
      </div>
    </div>
  );
}
