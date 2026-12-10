import type { Metadata } from "next";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { CabangForm } from "@/features/admin/components/cabang-form";
import { getKategoriOptions } from "@/features/admin/server/cabang-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tambah Cabang",
  robots: { index: false, follow: false },
};

export default async function TambahCabangPage() {
  const kategori = await getKategoriOptions();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Cabang lomba"
        title="Tambah Cabang Lomba"
        description="Cabang baru langsung muncul di landing page dan formulir pendaftaran setelah disimpan."
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="text-base">Detail cabang</CardTitle>
        </CardHeader>
        <CardContent>
          {kategori.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada kategori. Tambahkan kategori lomba terlebih dahulu
              sebelum membuat cabang.
            </p>
          ) : (
            <CabangForm kategori={kategori} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
