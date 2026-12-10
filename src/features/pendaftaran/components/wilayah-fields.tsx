"use client";

import { useMemo } from "react";
import { Info } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { findDesa, getKecamatan, kecamatanList } from "../data/wilayah";

import { Field } from "./field";

export function WilayahFields({
  kecamatanKode,
  desaNama,
  onKecamatanChange,
  onDesaChange,
  errorKecamatan,
  errorDesa,
}: {
  kecamatanKode: string;
  desaNama: string;
  onKecamatanChange: (kode: string) => void;
  onDesaChange: (nama: string) => void;
  errorKecamatan?: string;
  errorDesa?: string;
}) {
  const kecamatan = kecamatanKode ? getKecamatan(kecamatanKode) : undefined;

  const desaCocok = useMemo(
    () => (kecamatanKode ? findDesa(kecamatanKode, desaNama) : undefined),
    [kecamatanKode, desaNama],
  );

  const manual = Boolean(desaNama.trim()) && !desaCocok;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        label="Kecamatan"
        htmlFor="kecamatanKode"
        required
        error={errorKecamatan}
      >
        <Select
          id="kecamatanKode"
          name="kecamatanKode"
          value={kecamatanKode}
          onChange={(event) => onKecamatanChange(event.target.value)}
          aria-invalid={Boolean(errorKecamatan)}
        >
          <option value="">Pilih kecamatan</option>
          {kecamatanList.map((item) => (
            <option key={item.kode} value={item.kode}>
              {item.nama}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Desa/Kelurahan"
        htmlFor="desaNama"
        required
        error={errorDesa}
        hint={kecamatan ? `${kecamatan.desa.length} pilihan` : undefined}
      >
        <Input
          id="desaNama"
          name="desaNama"
          list="daftar-desa"
          autoComplete="off"
          value={desaNama}
          onChange={(event) => onDesaChange(event.target.value)}
          placeholder={
            kecamatanKode
              ? "Cari atau tulis nama desa/kelurahan"
              : "Pilih kecamatan terlebih dahulu"
          }
          disabled={!kecamatanKode}
          aria-invalid={Boolean(errorDesa)}
        />
        {kecamatanKode && (
          <datalist id="daftar-desa">
            {kecamatan?.desa.map((desa) => (
              <option key={desa.kode} value={desa.nama} />
            ))}
          </datalist>
        )}
        {manual && (
          <p className="flex items-start gap-1.5 rounded-lg bg-muted px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Desa/kelurahan &ldquo;{desaNama.trim()}&rdquo; tidak ada di daftar
              resmi dan akan disimpan sebagai isian manual untuk diverifikasi
              panitia.
            </span>
          </p>
        )}
      </Field>
    </div>
  );
}
