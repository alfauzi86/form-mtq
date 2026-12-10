import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CabangRingkas } from "@/features/pendaftaran/server/cabang";
import { cn, formatAngka } from "@/lib/utils";

import type { LandingContent } from "../schema";

export function DaftarCabang({
  cabang,
  content,
}: {
  cabang: CabangRingkas[];
  content: LandingContent["cabang"];
}) {
  const kelompok = new Map<string, CabangRingkas[]>();
  for (const item of cabang) {
    const list = kelompok.get(item.kelompok) ?? [];
    list.push(item);
    kelompok.set(item.kelompok, list);
  }

  return (
    <section
      id="cabang"
      className="border-y border-border bg-white/60 bg-grid-pattern"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow={content.eyebrow}
            judul={content.judul}
            deskripsi={content.deskripsi}
          />
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/pendaftaran">
              Daftar sekarang
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="mt-10 space-y-10">
          {[...kelompok.entries()].map(([namaKelompok, items]) => (
            <div key={namaKelompok}>
              <h3 className="mb-3 text-sm font-bold tracking-wide text-muted-foreground uppercase">
                {namaKelompok}
              </h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const penuh = item.sisa <= 0;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex flex-col rounded-2xl border bg-card p-5 shadow-sm transition-colors",
                        penuh
                          ? "border-border/60 opacity-70"
                          : "border-border hover:border-primary/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm leading-snug font-semibold text-foreground">
                          {item.nama}
                        </h4>
                        <Badge variant={penuh ? "destructive" : "success"}>
                          {penuh ? "Kuota penuh" : `${item.sisa} tersisa`}
                        </Badge>
                      </div>
                      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                        {item.deskripsi}
                      </p>
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5" />
                            {formatAngka(item.kuota - item.sisa)} /{" "}
                            {formatAngka(item.kuota)} peserta
                          </span>
                          <span>{Math.round(((item.kuota - item.sisa) / item.kuota) * 100)}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              penuh ? "bg-destructive" : "bg-primary",
                            )}
                            style={{
                              width: `${Math.min(100, ((item.kuota - item.sisa) / item.kuota) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
