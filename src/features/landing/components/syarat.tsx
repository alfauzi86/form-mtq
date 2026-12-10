import { CheckCircle2 } from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

import type { LandingContent } from "../schema";

export function Syarat({ syarat }: { syarat: LandingContent["syarat"] }) {

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <SectionHeading eyebrow={syarat.eyebrow} judul={syarat.judul} />
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {syarat.items.map((item) => (
            <li key={item} className="flex gap-3 text-sm text-muted-foreground">
              <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-primary" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
