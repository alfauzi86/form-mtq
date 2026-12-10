import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { CabangForm } from "@/features/admin/components/cabang-form";
import {
  getCabangById,
  getKategoriOptions,
} from "@/features/admin/server/cabang-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Cabang",
  robots: { index: false, follow: false },
};

export default async function EditCabangPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  const [cabang, kategori] = await Promise.all([
    getCabangById(id),
    getKategoriOptions(),
  ]);

  if (!cabang) notFound();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Cabang lomba"
        title={cabang.nama}
        description="Perbarui detail cabang, kuota, dan status tampil. Kuota tidak boleh lebih kecil dari jumlah peserta terdaftar."
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="text-base">Detail cabang</CardTitle>
        </CardHeader>
        <CardContent>
          <CabangForm kategori={kategori} cabang={cabang} />
        </CardContent>
      </Card>
    </div>
  );
}
