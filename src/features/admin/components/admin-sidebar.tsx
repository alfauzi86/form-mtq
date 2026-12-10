"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  ListTree,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { logoutAction } from "../server/auth-actions";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/pendaftar", label: "Pendaftar", icon: Users },
  { href: "/admin/cabang", label: "Cabang & Kategori", icon: ListTree },
  { href: "/admin/konten", label: "Konten Landing", icon: FileText },
  { href: "/admin/akun", label: "Akun Admin", icon: ShieldCheck },
];

export function AdminSidebar({ username }: { username: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col border-b border-border bg-card lg:min-h-screen lg:border-r lg:border-b-0">
      <div className="flex items-center gap-2.5 px-4 py-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ShieldCheck className="size-5" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-bold text-foreground">Admin MTQ</p>
          <p className="text-[11px] text-muted-foreground">Kabupaten Kediri</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-soft text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-between gap-3 border-t border-border p-3 lg:block">
        <p className="px-1 text-[11px] text-muted-foreground lg:px-2 lg:pb-2">
          Masuk sebagai{" "}
          <span className="font-semibold text-foreground">{username}</span>
        </p>
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="w-auto justify-start lg:w-full"
          >
            <LogOut />
            Keluar
          </Button>
        </form>
      </div>
    </aside>
  );
}
