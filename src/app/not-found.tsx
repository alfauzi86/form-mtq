import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <FileQuestion className="size-8" />
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Halaman atau data pendaftaran yang Anda cari tidak tersedia. Periksa
        kembali tautan yang Anda gunakan.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Kembali ke beranda</Link>
      </Button>
    </div>
  );
}
