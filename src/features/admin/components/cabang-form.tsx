"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Save, Users } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { slugify } from "../schemas";
import {
  saveCabangAction,
  type AdminFormState,
} from "../server/cabang-actions";

const initialState: AdminFormState = {};

export type KategoriOption = {
  id: number;
  nama: string;
  aktif: boolean;
};

export function CabangForm({
  kategori,
  cabang,
}: {
  kategori: KategoriOption[];
  cabang?: {
    id: number;
    kode: string;
    nama: string;
    slug: string;
    kategoriId: number;
    deskripsi: string;
    kuota: number;
    terpakai: number;
    urutan: number;
    aktif: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(
    saveCabangAction,
    initialState,
  );

  const [nama, setNama] = useState(cabang?.nama ?? "");
  const [slug, setSlug] = useState(cabang?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(cabang?.slug));
  const [kode, setKode] = useState(cabang?.kode ?? "");

  return (
    <form action={formAction} className="space-y-5">
      {cabang && <input type="hidden" name="id" value={cabang.id} />}

      <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
        <div className="space-y-1.5">
          <Label htmlFor="kode">Kode</Label>
          <Input
            id="kode"
            name="kode"
            value={kode}
            onChange={(event) =>
              setKode(event.target.value.toUpperCase().slice(0, 8))
            }
            placeholder="TWD"
            maxLength={8}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="nama">Nama cabang lomba</Label>
          <Input
            id="nama"
            name="nama"
            value={nama}
            onChange={(event) => {
              const value = event.target.value;
              setNama(value);
              if (!slugTouched) setSlug(slugify(value));
            }}
            placeholder="Tilawah Al-Qur'an Dewasa"
            maxLength={120}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="kategoriId">Kategori</Label>
          <Select
            id="kategoriId"
            name="kategoriId"
            defaultValue={cabang?.kategoriId ?? ""}
            required
          >
            <option value="" disabled>
              Pilih kategori
            </option>
            {kategori.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
                {item.aktif ? "" : " (nonaktif)"}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
            placeholder="tilawah-dewasa"
            maxLength={120}
          />
          <p className="text-[11px] text-muted-foreground">
            Unik. Kosongkan jika ingin dibuat otomatis.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="deskripsi">Deskripsi</Label>
        <Textarea
          id="deskripsi"
          name="deskripsi"
          defaultValue={cabang?.deskripsi ?? ""}
          placeholder="Deskripsi singkat cabang lomba..."
          maxLength={600}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="kuota">Kuota</Label>
          <Input
            id="kuota"
            name="kuota"
            type="number"
            min={cabang?.terpakai ?? 0}
            max={100000}
            defaultValue={cabang?.kuota ?? 20}
            required
          />
          {cabang && (
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Users className="size-3" />
              Terdaftar: {cabang.terpakai} peserta
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="urutan">Urutan tampil</Label>
          <Input
            id="urutan"
            name="urutan"
            type="number"
            min={0}
            max={999}
            defaultValue={cabang?.urutan ?? 0}
          />
        </div>

        <div className="flex items-end">
          <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
            <input
              type="checkbox"
              name="aktif"
              defaultChecked={cabang?.aktif ?? true}
              className="size-4 accent-primary"
            />
            <span>
              <span className="font-medium text-foreground">Aktif</span>
              <span className="block text-[11px] text-muted-foreground">
                Tampil di landing & form
              </span>
            </span>
          </label>
        </div>
      </div>

      {state.error && (
        <Alert variant="error">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button asChild variant="ghost">
          <Link href="/admin/cabang">
            <ArrowLeft />
            Batal
          </Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Save />}
          {cabang ? "Simpan Perubahan" : "Tambah Cabang"}
        </Button>
      </div>
    </form>
  );
}
