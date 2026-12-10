import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AkunForm, AkunInfo } from "@/features/admin/components/akun-form";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { formatTanggal } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Akun Admin",
  robots: { index: false, follow: false },
};

export default async function AdminAkunPage() {
  const session = await requireAdmin();
  const admin = await prisma.admin.findUnique({
    where: { id: session.adminId },
    select: { username: true, lastLoginAt: true, passwordUpdatedAt: true },
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Keamanan"
        title="Akun Admin"
        description="Kelola kredensial akun admin. Hanya ada satu akun admin untuk panel ini."
      />

      <div className="grid max-w-4xl gap-4 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4.5 text-primary" />
              Informasi akun
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Username
              </p>
              <p className="mt-1 font-semibold text-foreground">
                {admin?.username ?? session.username}
              </p>
            </div>
            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Login terakhir
              </p>
              <p className="mt-1 text-sm text-foreground">
                {admin?.lastLoginAt
                  ? formatTanggal(admin.lastLoginAt, {
                      dateStyle: "long",
                      timeStyle: "short",
                      timeZone: "Asia/Jakarta",
                    })
                  : "Belum pernah login"}
              </p>
            </div>
            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Password diperbarui
              </p>
              <p className="mt-1 text-sm text-foreground">
                {admin
                  ? formatTanggal(admin.passwordUpdatedAt, {
                      dateStyle: "long",
                      timeZone: "Asia/Jakarta",
                    })
                  : "-"}
              </p>
            </div>
            <Badge variant="success">Sesi aktif · berlaku 8 jam</Badge>
            <AkunInfo />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ganti password</CardTitle>
          </CardHeader>
          <CardContent>
            <AkunForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
