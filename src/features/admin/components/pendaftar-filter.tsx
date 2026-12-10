"use client";

import Link from "next/link";
import { Filter, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function PendaftarFilter({
  values,
  kategori,
  cabang,
  kecamatan,
}: {
  values: {
    q: string;
    cabang: string;
    kategori: string;
    kecamatan: string;
    status: string;
    daftarUlang: string;
  };
  kategori: Array<{ id: number; nama: string; aktif: boolean }>;
  cabang: Array<{
    id: number;
    nama: string;
    kategoriId: number;
    aktif: boolean;
  }>;
  kecamatan: Array<{ kode: string; nama: string }>;
}) {
  return (
    <form
      action="/admin/pendaftar"
      method="get"
      className="rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <div className="space-y-1.5 xl:col-span-1">
          <Label htmlFor="q" className="text-xs">
            Cari
          </Label>
          <Input
            id="q"
            name="q"
            defaultValue={values.q}
            placeholder="Nama, kode, no. HP, NIK tersamarkan"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kategori" className="text-xs">
            Kategori
          </Label>
          <Select id="kategori" name="kategori" defaultValue={values.kategori}>
            <option value="">Semua kategori</option>
            {kategori.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
                {item.aktif ? "" : " (nonaktif)"}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cabang" className="text-xs">
            Cabang lomba
          </Label>
          <Select id="cabang" name="cabang" defaultValue={values.cabang}>
            <option value="">Semua cabang</option>
            {cabang.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kecamatan" className="text-xs">
            Kecamatan
          </Label>
          <Select
            id="kecamatan"
            name="kecamatan"
            defaultValue={values.kecamatan}
          >
            <option value="">Semua kecamatan</option>
            {kecamatan.map((item) => (
              <option key={item.kode} value={item.kode}>
                {item.nama}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status" className="text-xs">
            Status verifikasi
          </Label>
          <Select id="status" name="status" defaultValue={values.status}>
            <option value="">Semua status</option>
            <option value="TERDAFTAR">Terdaftar</option>
            <option value="TERVERIFIKASI">Terverifikasi</option>
            <option value="DITOLAK">Ditolak</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="daftarUlang" className="text-xs">
            Daftar ulang
          </Label>
          <Select
            id="daftarUlang"
            name="daftarUlang"
            defaultValue={values.daftarUlang}
          >
            <option value="">Semua</option>
            <option value="sudah">Sudah daftar ulang</option>
            <option value="belum">Belum daftar ulang</option>
          </Select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          <Filter />
          Terapkan Filter
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/pendaftar">
            <RotateCcw />
            Reset
          </Link>
        </Button>
      </div>
    </form>
  );
}
