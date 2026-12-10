import { ChevronDown } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

import type { LandingContent } from "../schema";

export function Faq({ faq }: { faq: LandingContent["faq"] }) {

  return (
    <section id="faq" className="mx-auto w-full max-w-4xl px-4 pb-20 sm:px-6">
      <SectionHeading
        eyebrow={faq.eyebrow}
        judul={faq.judul}
        align="center"
      />

      <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {faq.items.map((item) => (
          <details key={item.tanya} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-foreground marker:hidden hover:bg-muted/60">
              {item.tanya}
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
              {item.jawab}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
