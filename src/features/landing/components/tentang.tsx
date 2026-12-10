import { CheckCircle2 } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

import type { LandingContent } from "../schema";

export function Tentang({ tentang }: { tentang: LandingContent["tentang"] }) {

  return (
    <section id="tentang" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow={tentang.eyebrow}
            judul={tentang.judul}
          />
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {tentang.paragraf.map((paragraf, index) => (
              <p key={index}>{paragraf}</p>
            ))}
          </div>
        </div>

        <div className="grid gap-4 self-center">
          {tentang.keunggulan.map((item) => (
            <div
              key={item.judul}
              className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {item.judul}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.deskripsi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
