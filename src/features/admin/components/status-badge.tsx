import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<
  string,
  { label: string; variant: "default" | "success" | "destructive" | "warning" }
> = {
  TERDAFTAR: { label: "Terdaftar", variant: "warning" },
  TERVERIFIKASI: { label: "Terverifikasi", variant: "success" },
  DITOLAK: { label: "Ditolak", variant: "destructive" },
};

export function StatusBadge({ status }: { status: string }) {
  const item = STATUS_MAP[status] ?? {
    label: status,
    variant: "outline" as const,
  };
  return <Badge variant={item.variant}>{item.label}</Badge>;
}

export function DaftarUlangBadge({ sudah }: { sudah: boolean }) {
  return (
    <Badge variant={sudah ? "success" : "outline"}>
      {sudah ? "Sudah" : "Belum"}
    </Badge>
  );
}
