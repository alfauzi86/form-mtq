import { DaftarCabang } from "@/features/landing/components/daftar-cabang";
import { CtaDaftar } from "@/features/landing/components/cta-daftar";
import { Faq } from "@/features/landing/components/faq";
import { Hero } from "@/features/landing/components/hero";
import { Jadwal } from "@/features/landing/components/jadwal";
import { Statistik } from "@/features/landing/components/statistik";
import { Syarat } from "@/features/landing/components/syarat";
import { Tentang } from "@/features/landing/components/tentang";
import { wilayah } from "@/features/pendaftaran/data/wilayah";
import { getCabangRingkas } from "@/features/pendaftaran/server/cabang";

// Landing page memakai data kuota dari database; revalidasi tiap 30 detik.
export const revalidate = 30;

export default async function HomePage() {
  const cabang = await getCabangRingkas();

  const totalKuota = cabang.reduce((total, item) => total + item.kuota, 0);
  const sisaKuota = cabang.reduce((total, item) => total + item.sisa, 0);

  return (
    <>
      <Hero />
      <Statistik
        jumlahCabang={cabang.length}
        totalKuota={totalKuota}
        sisaKuota={sisaKuota}
        jumlahKecamatan={wilayah.jumlahKecamatan}
      />
      <Tentang />
      <DaftarCabang cabang={cabang} />
      <Jadwal />
      <Syarat />
      <Faq />
      <CtaDaftar />
    </>
  );
}
