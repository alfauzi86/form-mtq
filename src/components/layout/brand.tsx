import Link from "next/link";

import { cn } from "@/lib/utils";

export function Brand({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-3", className)}
      aria-label="Beranda MTQ Kabupaten Kediri"
    >
      <span className="relative flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-3">
        <svg
          viewBox="0 0 48 48"
          className="size-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 3l4.9 11.6L40.5 10 36 21.7 47.6 26.6 36 31.5 40.5 43.2 28.9 38.7 24 50.3 19.1 38.7 7.5 43.2 12 31.5.4 26.6 12 21.7 7.5 10l11.6 4.6L24 3z"
            fill="currentColor"
            opacity="0.16"
          />
          <path
            d="M24 9.5l3.3 7.9 7.9 3.3-7.9 3.3-3.3 7.9-3.3-7.9-7.9-3.3 7.9-3.3 3.3-7.9z"
            fill="currentColor"
          />
          <circle cx="34.5" cy="34.5" r="3.5" fill="currentColor" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold tracking-tight text-foreground">
          MTQ Kab. Kediri
        </span>
        {!compact && (
          <span className="block text-[11px] font-medium text-muted-foreground">
            LPTQ Kabupaten Kediri
          </span>
        )}
      </span>
    </Link>
  );
}
