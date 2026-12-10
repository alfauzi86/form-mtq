import type { Metadata } from "next";
import { Amiri, Plus_Jakarta_Sans } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { kegiatan } from "@/config/kegiatan";
import { site } from "@/config/site";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: `Pendaftaran ${kegiatan.singkatan} ${kegiatan.tahun} – ${kegiatan.tingkat}`,
    template: `%s | ${kegiatan.singkatan} ${kegiatan.tingkat} ${kegiatan.tahun}`,
  },
  description: site.deskripsi,
  keywords: [
    "MTQ",
    "MTQ Kediri",
    "pendaftaran MTQ",
    `MTQ ${kegiatan.tahun}`,
    "Kabupaten Kediri",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: `Pendaftaran ${kegiatan.singkatan} ${kegiatan.tahun} – ${kegiatan.tingkat}`,
    description: site.deskripsi,
    siteName: site.nama,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${amiri.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
