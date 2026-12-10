import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { KontenEditor } from "@/features/admin/components/konten-editor";
import { getIdentitasSitus, getLandingContent } from "@/lib/konten";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Konten Landing",
  robots: { index: false, follow: false },
};

export default async function AdminKontenPage() {
  const [konten, identitas] = await Promise.all([
    getLandingContent(),
    getIdentitasSitus(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Tampilan publik"
        title="Konten Landing"
        description="Ubah teks hero, statistik, tentang, jadwal, syarat, FAQ, CTA, serta identitas dan kontak di footer."
        action={
          <Button asChild variant="outline">
            <Link href="/" target="_blank" rel="noreferrer">
              Buka landing page
              <ArrowUpRight />
            </Link>
          </Button>
        }
      />

      <KontenEditor konten={konten} identitas={identitas} />
    </div>
  );
}
