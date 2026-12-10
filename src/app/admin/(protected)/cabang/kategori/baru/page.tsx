import type { Metadata } from "next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { KategoriForm } from "@/features/admin/components/kategori-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tambah Kategori",
  robots: { index: false, follow: false },
};

export default function TambahKategoriPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Kategori lomba"
        title="Tambah Kategori"
        description="Kategori menjadi judul kelompok pada daftar cabang di landing page."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Detail kategori</CardTitle>
        </CardHeader>
        <CardContent>
          <KategoriForm />
        </CardContent>
      </Card>
    </div>
  );
}
