import { formatAngka } from "@/lib/utils";

import type { LandingContent } from "../schema";

export function Statistik({
  statistik,
  jumlahCabang,
  totalKuota,
  sisaKuota,
  jumlahKecamatan,
}: {
  statistik: LandingContent["statistik"];
  jumlahCabang: number;
  totalKuota: number;
  sisaKuota: number;
  jumlahKecamatan: number;
}) {
  const items = [
    { label: statistik.cabang, value: formatAngka(jumlahCabang) },
    { label: statistik.kuota, value: formatAngka(totalKuota) },
    { label: statistik.sisa, value: formatAngka(sisaKuota) },
    { label: statistik.wilayah, value: formatAngka(jumlahKecamatan) },
  ];

  return (
    <section className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4 sm:px-6">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-lg md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="bg-card px-5 py-5 text-center">
            <div className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              {item.value}
            </div>
            <div className="mt-1 text-xs font-medium text-muted-foreground">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
