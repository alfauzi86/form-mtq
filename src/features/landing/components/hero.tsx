import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { kegiatan } from "@/config/kegiatan";
import { formatTanggal } from "@/lib/utils";

import type { LandingContent } from "../schema";
import { Countdown } from "./countdown";

export function Hero({ hero }: { hero: LandingContent["hero"] }) {

  return (
    <section className="relative overflow-hidden bg-hero-pattern text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-[420px] rounded-full border border-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 size-[380px] rounded-full border border-white/10"
      />
      <p
        aria-hidden
        className="pointer-events-none absolute top-10 right-6 hidden font-arabic text-7xl text-white/10 lg:block"
        dir="rtl"
      >
        {kegiatan.arabic}
      </p>

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/15 px-3.5 py-1.5 text-xs font-semibold text-amber-100">
            <span className="size-1.5 rounded-full bg-accent" />
            {hero.badge}
          </span>

          <h1 className="mt-5 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
            {hero.judul}
            <span className="mt-2 block text-accent">{hero.judulAksen}</span>
          </h1>

          <p
            className="mt-3 font-arabic text-2xl text-white/80 sm:text-3xl"
            dir="rtl"
          >
            {kegiatan.arabic}
          </p>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            {hero.deskripsi}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="accent">
              <Link href="/pendaftaran">
                {hero.ctaUtama}
                <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white"
            >
              <Link href="#cabang">{hero.ctaSekunder}</Link>
            </Button>
          </div>

          <p className="mt-4 text-xs text-white/60">{hero.catatan}</p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">
                Menuju hari pelaksanaan
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {formatTanggal(kegiatan.mulai, { dateStyle: "long" })}
              </p>
            </div>
            <CalendarDays className="size-9 text-accent" />
          </div>

          <div className="mt-5">
            <Countdown target={kegiatan.mulai} />
          </div>

          <dl className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
              <div>
                <dt className="text-white/60">Lokasi utama</dt>
                <dd className="font-medium text-white">{kegiatan.lokasi}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <ClipboardList className="mt-0.5 size-4 shrink-0 text-accent" />
              <div>
                <dt className="text-white/60">Batas pendaftaran</dt>
                <dd className="font-medium text-white">
                  {formatTanggal(kegiatan.pendaftaranDitutup, {
                    dateStyle: "long",
                  })}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
