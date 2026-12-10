"use client";

import { useEffect, useState } from "react";

type Remaining = {
  hari: number;
  jam: number;
  menit: number;
  detik: number;
};

function hitung(target: string): Remaining | null {
  const diff = new Date(target).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return null;

  return {
    hari: Math.floor(diff / 86_400_000),
    jam: Math.floor((diff / 3_600_000) % 24),
    menit: Math.floor((diff / 60_000) % 60),
    detik: Math.floor((diff / 1_000) % 60),
  };
}

export function Countdown({ target }: { target: string }) {
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(hitung(target));
    tick();
    const timer = window.setInterval(tick, 1_000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (!remaining) return null;

  const items = [
    { label: "Hari", value: remaining.hari },
    { label: "Jam", value: remaining.jam },
    { label: "Menit", value: remaining.menit },
    { label: "Detik", value: remaining.detik },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-white/15 bg-white/10 px-2 py-2.5 text-center backdrop-blur-sm"
        >
          <div className="text-xl font-bold tabular-nums text-white sm:text-2xl">
            {String(item.value).padStart(2, "0")}
          </div>
          <div className="text-[10px] font-medium tracking-wider text-white/70 uppercase">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
