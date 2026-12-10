import Link from "next/link";
import { Lock, Mail, MapPin, Phone } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { kegiatan } from "@/config/kegiatan";
import { getIdentitasSitus } from "@/lib/konten";

export async function SiteFooter() {
  const identitas = await getIdentitasSitus();

  return (
    <footer className="no-print mt-20 border-t border-border bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Brand />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {identitas.deskripsi}
          </p>
          <p className="text-xs text-muted-foreground">
            © {kegiatan.tahun} {identitas.nama}. Seluruh hak cipta dilindungi.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Navigasi</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link className="hover:text-primary" href="/">
                Beranda
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/#cabang">
                Cabang Lomba
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/pendaftaran">
                Formulir Pendaftaran
              </Link>
            </li>
            <li>
              <Link className="hover:text-primary" href="/#faq">
                Pertanyaan Umum
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Sekretariat</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{identitas.kontak.alamat}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{identitas.kontak.telepon}</span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{identitas.kontak.email}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70 py-4">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left">
          <span>{kegiatan.namaLengkap}</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium transition-colors hover:bg-muted hover:text-foreground"
          >
            <Lock className="size-3" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
