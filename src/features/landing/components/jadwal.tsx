import { SectionHeading } from "@/components/shared/section-heading";

import type { LandingContent } from "../schema";

export function Jadwal({ jadwal }: { jadwal: LandingContent["jadwal"] }) {

  return (
    <section id="jadwal" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow={jadwal.eyebrow}
        judul={jadwal.judul}
        deskripsi={jadwal.deskripsi}
      />

      <ol className="mt-10 grid gap-4 md:grid-cols-2">
        {jadwal.items.map((item, index) => (
          <li
            key={item.judul}
            className="relative flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                {item.tanggal}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-foreground">
                {item.judul}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.deskripsi}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
