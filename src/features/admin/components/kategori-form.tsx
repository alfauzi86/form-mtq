"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { slugify } from "../schemas";
import {
  saveKategoriAction,
  type AdminFormState,
} from "../server/cabang-actions";

const initialState: AdminFormState = {};

export function KategoriForm({
  kategori,
}: {
  kategori?: {
    id: number;
    nama: string;
    slug: string;
    urutan: number;
    aktif: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(
    saveKategoriAction,
    initialState,
  );

  const [nama, setNama] = useState(kategori?.nama ?? "");
  const [slug, setSlug] = useState(kategori?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(kategori?.slug));

  return (
    <form action={formAction} className="space-y-5">
      {kategori && <input type="hidden" name="id" value={kategori.id} />}

      <div className="space-y-1.5">
        <Label htmlFor="nama">Nama kategori</Label>
        <Input
          id="nama"
          name="nama"
          value={nama}
          onChange={(event) => {
            const value = event.target.value;
            setNama(value);
            if (!slugTouched) setSlug(slugify(value));
          }}
          placeholder="Contoh: Tilawah"
          maxLength={80}
          required
        />
        <p className="text-[11px] text-muted-foreground">
          Nama ini tampil sebagai judul kelompok di landing page.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
            placeholder="tilawah"
            maxLength={80}
          />
          <p className="text-[11px] text-muted-foreground">
            Unik. Kosongkan jika ingin dibuat otomatis.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="urutan">Urutan tampil</Label>
          <Input
            id="urutan"
            name="urutan"
            type="number"
            min={0}
            max={999}
            defaultValue={kategori?.urutan ?? 0}
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
        <input
          type="checkbox"
          name="aktif"
          defaultChecked={kategori?.aktif ?? true}
          className="size-4 accent-primary"
        />
        <span>
          <span className="font-medium text-foreground">Aktif</span>
          <span className="block text-xs text-muted-foreground">
            Kategori nonaktif tidak ditampilkan di landing page.
          </span>
        </span>
      </label>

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
          {kategori ? "Simpan Perubahan" : "Tambah Kategori"}
        </Button>
      </div>
    </form>
  );
}
