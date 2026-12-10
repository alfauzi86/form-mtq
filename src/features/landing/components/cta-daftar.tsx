import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { LandingContent } from "../schema";

export function CtaDaftar({ cta }: { cta: LandingContent["cta"] }) {

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-hero-pattern px-6 py-12 text-white sm:px-12">
        <div
          aria-hidden
          className="absolute -top-16 -right-10 size-56 rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="absolute -bottom-24 left-10 size-64 rounded-full border border-white/10"
        />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {cta.judul}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              {cta.deskripsi}
            </p>
          </div>
          <Button asChild size="lg" variant="accent" className="shrink-0">
            <Link href="/pendaftaran">
              {cta.tombol}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
