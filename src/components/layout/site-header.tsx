import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/#tentang", label: "Tentang" },
  { href: "/#cabang", label: "Cabang Lomba" },
  { href: "/#jadwal", label: "Jadwal" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button asChild size="sm" className="h-10 px-4">
          <Link href="/pendaftaran">
            Daftar Sekarang
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </header>
  );
}
