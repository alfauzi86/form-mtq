"use client";

import { Check, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { CabangAktif } from "@/features/pendaftaran/server/cabang";
import { cn, formatAngka } from "@/lib/utils";

export function CabangPicker({
  cabang,
  value,
  onChange,
  error,
}: {
  cabang: CabangAktif[];
  value: number | undefined;
  onChange: (id: number) => void;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <div
        role="radiogroup"
        aria-label="Pilihan cabang lomba"
        aria-invalid={Boolean(error)}
        className="grid gap-2.5 sm:grid-cols-2"
      >
        {cabang.map((item) => {
          const selected = value === item.id;
          const disabled = item.penuh;

          return (
            <label
              key={item.id}
              className={cn(
                "relative flex cursor-pointer flex-col rounded-xl border p-3.5 transition-colors",
                selected
                  ? "border-primary bg-primary-soft ring-1 ring-primary"
                  : "border-border bg-card hover:border-primary/40",
                disabled &&
                  "cursor-not-allowed border-border/60 bg-muted/40 opacity-70 hover:border-border/60",
              )}
            >
              <input
                type="radio"
                name="cabangId"
                value={item.id}
                checked={selected}
                disabled={disabled}
                onChange={() => onChange(item.id)}
                className="sr-only"
              />

              <div className="flex items-start justify-between gap-2">
                <span className="text-sm leading-snug font-semibold text-foreground">
                  {item.nama}
                </span>
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-card text-transparent",
                  )}
                  aria-hidden
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </div>

              <span className="mt-1 text-[11px] font-medium text-muted-foreground">
                {item.kelompok}
              </span>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Users className="size-3" />
                  {formatAngka(item.sisa)} dari {formatAngka(item.kuota)} tersisa
                </span>
                {item.penuh ? (
                  <Badge variant="destructive">Kuota penuh</Badge>
                ) : item.sisa <= 5 ? (
                  <Badge variant="warning">Hampir penuh</Badge>
                ) : (
                  <Badge variant="success">Tersedia</Badge>
                )}
              </div>
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
