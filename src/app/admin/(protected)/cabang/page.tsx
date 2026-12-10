import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import {
  deleteCabangAction,
  deleteKategoriAction,
  toggleCabangAktifAction,
} from "@/features/admin/server/cabang-actions";
import { getAdminCabangData } from "@/features/admin/server/cabang-queries";
import { formatAngka } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cabang & Kategori",
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminCabangPage({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; error?: string }>;
}) {
  const [data, params] = await Promise.all([
    getAdminCabangData(),
    searchParams,
  ]);

  const pesan = first(params.pesan);
  const error = first(params.error);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Data lomba"
        title="Cabang & Kategori"
        description="Kelola kategori, cabang lomba, dan kuota peserta. Perubahan langsung tampil di landing page dan formulir pendaftaran."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/cabang/kategori/baru">
                <Plus />
                Kategori
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/cabang/baru">
                <Plus />
                Cabang Lomba
              </Link>
            </Button>
          </div>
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

      <Card>
        <CardHeader className="flex-row items-center gap-2">
          <Layers className="size-4.5 text-primary" />
          <CardTitle className="text-base">Kategori lomba</CardTitle>
          <span className="text-xs text-muted-foreground">
            {data.kategori.length} kategori
          </span>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.kategori.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.nama}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      /{item.slug} · urutan {item.urutan}
                    </p>
                  </div>
                  <Badge variant={item.aktif ? "success" : "outline"}>
                    {item.aktif ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {item.jumlahCabang} cabang ·{" "}
                  {formatAngka(item.totalTerpakai)}/
                  {formatAngka(item.totalKuota)} peserta
                </p>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/cabang/kategori/${item.id}`}>
                      <Pencil />
                      Edit
                    </Link>
                  </Button>
                  {item.jumlahCabang === 0 ? (
                    <form action={deleteKategoriAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <ConfirmButton
                        message={`Hapus kategori "${item.nama}"?`}
                        className="text-destructive hover:bg-red-50"
                      >
                        <Trash2 />
                        Hapus
                      </ConfirmButton>
                    </form>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">
                      Hapus cabang terlebih dahulu
                    </span>
                  )}
                </div>
              </div>
            ))}
            {data.kategori.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Belum ada kategori. Tambahkan kategori terlebih dahulu.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Daftar cabang lomba</CardTitle>
            <span className="text-xs text-muted-foreground">
              {data.cabang.length} cabang
            </span>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/50 text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-2.5 font-semibold">Cabang</th>
                  <th className="px-4 py-2.5 font-semibold">Kategori</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Kuota</th>
                  <th className="px-4 py-2.5 text-right font-semibold">
                    Terpakai
                  </th>
                  <th className="px-4 py-2.5 text-right font-semibold">Sisa</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.cabang.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/70 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{item.nama}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.kode} · /{item.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.kategoriNama}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatAngka(item.kuota)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatAngka(item.terpakai)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span
                        className={
                          item.sisa === 0
                            ? "font-semibold text-destructive"
                            : "font-semibold text-foreground"
                        }
                      >
                        {formatAngka(item.sisa)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={item.aktif ? "success" : "outline"}>
                        {item.aktif ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/cabang/${item.id}`}>
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                        <form action={toggleCabangAktifAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <ConfirmButton
                            message={
                              item.aktif
                                ? `Nonaktifkan "${item.nama}"? Cabang tidak akan tampil di landing dan form.`
                                : `Aktifkan kembali "${item.nama}"?`
                            }
                            variant="ghost"
                          >
                            <Power />
                            {item.aktif ? "Nonaktifkan" : "Aktifkan"}
                          </ConfirmButton>
                        </form>
                        {item.jumlahPendaftar === 0 ? (
                          <form action={deleteCabangAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <ConfirmButton
                              message={`Hapus cabang "${item.nama}"? Tindakan ini permanen.`}
                              variant="ghost"
                              className="text-destructive hover:bg-red-50"
                            >
                              <Trash2 />
                            </ConfirmButton>
                          </form>
                        ) : (
                          <span
                            className="px-1.5 text-[11px] text-muted-foreground"
                            title="Cabang sudah memiliki pendaftar sehingga tidak bisa dihapus."
                          >
                            {item.jumlahPendaftar} pendaftar
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 px-4 pb-4 lg:hidden">
            {data.cabang.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.nama}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.kode} · {item.kategoriNama}
                    </p>
                  </div>
                  <Badge variant={item.aktif ? "success" : "outline"}>
                    {item.aktif ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Kuota {formatAngka(item.kuota)} · terpakai{" "}
                  {formatAngka(item.terpakai)} · sisa{" "}
                  {formatAngka(item.sisa)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/cabang/${item.id}`}>
                      <Pencil />
                      Edit
                    </Link>
                  </Button>
                  <form action={toggleCabangAktifAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <ConfirmButton
                      message={
                        item.aktif
                          ? `Nonaktifkan "${item.nama}"?`
                          : `Aktifkan kembali "${item.nama}"?`
                      }
                    >
                      <Power />
                      {item.aktif ? "Nonaktifkan" : "Aktifkan"}
                    </ConfirmButton>
                  </form>
                  {item.jumlahPendaftar === 0 && (
                    <form action={deleteCabangAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <ConfirmButton
                        message={`Hapus cabang "${item.nama}"?`}
                        className="text-destructive"
                      >
                        <Trash2 />
                        Hapus
                      </ConfirmButton>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.cabang.length === 0 && (
            <p className="px-4 pb-6 text-sm text-muted-foreground">
              Belum ada cabang lomba.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
