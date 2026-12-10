import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  SearchX,
} from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { PendaftarFilter } from "@/features/admin/components/pendaftar-filter";
import {
  DaftarUlangBadge,
  StatusBadge,
} from "@/features/admin/components/status-badge";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { toggleDaftarUlangFromListAction } from "@/features/admin/server/pendaftar-actions";
import {
  getPendaftarFilterOptions,
  getPendaftarList,
  parsePendaftarFilter,
} from "@/features/admin/server/pendaftar";
import { formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Data Pendaftar",
  robots: { index: false, follow: false },
};

type SearchParams = {
  q?: string;
  cabang?: string;
  kategori?: string;
  kecamatan?: string;
  status?: string;
  daftarUlang?: string;
  page?: string;
  pesan?: string;
  error?: string;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : (value ?? "");
}

export default async function AdminPendaftarPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const params = parsePendaftarFilter({
    q: first(raw.q),
    cabang: first(raw.cabang),
    kategori: first(raw.kategori),
    kecamatan: first(raw.kecamatan),
    status: first(raw.status),
    daftarUlang: first(raw.daftarUlang),
    page: first(raw.page),
  });

  const [data, options] = await Promise.all([
    getPendaftarList(params),
    getPendaftarFilterOptions(),
  ]);

  const pesan = first(raw.pesan);
  const error = first(raw.error);

  const baseQuery = {
    q: params.q,
    cabang: params.cabangId ? String(params.cabangId) : "",
    kategori: params.kategoriId ? String(params.kategoriId) : "",
    kecamatan: params.kecamatanKode,
    status: params.status,
    daftarUlang: params.daftarUlang,
  };

  const hrefForPage = (page: number) => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(baseQuery)) {
      if (value) sp.set(key, value);
    }
    sp.set("page", String(page));
    return `/admin/pendaftar?${sp.toString()}`;
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Pendaftaran"
        title="Data Pendaftar"
        description="Cari, filter, dan perbarui progres daftar ulang peserta. Klik nama peserta untuk melihat detail."
        action={
          <Button asChild variant="outline">
            <Link href="/api/admin/export">
              <Download />
              Ekspor CSV
            </Link>
          </Button>
        }
      />

      {pesan && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{pesan}</span>
        </Alert>
      )}
      {error && (
        <Alert variant="error">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </Alert>
      )}

      <PendaftarFilter
        values={{
          q: params.q,
          cabang: baseQuery.cabang,
          kategori: baseQuery.kategori,
          kecamatan: params.kecamatanKode,
          status: params.status,
          daftarUlang: params.daftarUlang,
        }}
        kategori={options.kategori}
        cabang={options.cabang}
        kecamatan={options.kecamatan}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground">{data.total}</span>{" "}
          pendaftar ditemukan
        </p>
        <p className="text-xs text-muted-foreground">
          Halaman {data.page} dari {data.totalPages}
        </p>
      </div>

      <Card>
        <CardContent className="px-0 py-0">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-2.5 font-semibold">Peserta</th>
                  <th className="px-4 py-2.5 font-semibold">Cabang</th>
                  <th className="px-4 py-2.5 font-semibold">Kecamatan</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Daftar ulang</th>
                  <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border/70 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/pendaftar/${row.id}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {row.nama}
                      </Link>
                      <p className="text-[11px] text-muted-foreground">
                        {row.kode} · NIK {row.nikMasked}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.cabangNama}
                      <p className="text-[11px] text-muted-foreground/80">
                        {row.kategoriNama}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.kecamatanNama}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      <DaftarUlangBadge sudah={row.daftarUlang} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatTanggal(row.createdAt, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/pendaftar/${row.id}`}>
                            <Eye />
                            Detail
                          </Link>
                        </Button>
                        <form action={toggleDaftarUlangFromListAction}>
                          <input type="hidden" name="id" value={row.id} />
                          <ConfirmButton
                            message={
                              row.daftarUlang
                                ? `Batalkan status daftar ulang ${row.nama}?`
                                : `Tandai ${row.nama} sudah daftar ulang?`
                            }
                            variant="ghost"
                          >
                            {row.daftarUlang ? "Batalkan" : "Tandai"}
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 p-4 lg:hidden">
            {data.rows.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/pendaftar/${row.id}`}
                      className="truncate font-semibold text-foreground hover:text-primary"
                    >
                      {row.nama}
                    </Link>
                    <p className="text-[11px] text-muted-foreground">
                      {row.kode} · NIK {row.nikMasked}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {row.cabangNama} · {row.kecamatanNama}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <DaftarUlangBadge sudah={row.daftarUlang} />
                  <span className="text-[11px] text-muted-foreground">
                    {formatTanggal(row.createdAt, {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <form
                    action={toggleDaftarUlangFromListAction}
                    className="ml-auto"
                  >
                    <input type="hidden" name="id" value={row.id} />
                    <Button type="submit" variant="outline" size="sm">
                      {row.daftarUlang ? "Batalkan" : "Tandai daftar ulang"}
                    </Button>
                  </form>
                </div>
              </div>
            ))}
          </div>

          {data.rows.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
              <SearchX className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                Tidak ada pendaftar yang cocok
              </p>
              <p className="text-xs text-muted-foreground">
                Coba ubah kata kunci atau filter yang dipilih.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            disabled={data.page <= 1}
            className={data.page <= 1 ? "pointer-events-none opacity-50" : ""}
          >
            <Link href={hrefForPage(Math.max(1, data.page - 1))}>
              <ChevronLeft />
              Sebelumnya
            </Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            {data.page} / {data.totalPages}
          </span>
          <Button
            asChild
            variant="outline"
            size="sm"
            disabled={data.page >= data.totalPages}
            className={
              data.page >= data.totalPages
                ? "pointer-events-none opacity-50"
                : ""
            }
          >
            <Link href={hrefForPage(Math.min(data.totalPages, data.page + 1))}>
              Berikutnya
              <ChevronRight />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
