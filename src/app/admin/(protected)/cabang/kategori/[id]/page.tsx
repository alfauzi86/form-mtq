import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { KategoriForm } from "@/features/admin/components/kategori-form";
import { getKategoriById } from "@/features/admin/server/cabang-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Kategori",
  robots: { index: false, follow: false },
};

export default async function EditKategoriPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const kategori = await getKategoriById(Number((await params).id));
  if (!kategori) notFound();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Kategori lomba"
        title={kategori.nama}
        description="Perbarui nama, slug, urutan tampil, dan status kategori."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Detail kategori</CardTitle>
        </CardHeader>
        <CardContent>
          <KategoriForm kategori={kategori} />
        </CardContent>
      </Card>
    </div>
  );
}
