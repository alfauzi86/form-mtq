"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  Loader2,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatAngka } from "@/lib/utils";

import type { CabangAktif } from "../server/cabang";
import { pendaftaranSchema, type PendaftaranInput } from "../schemas";
import { CabangPicker } from "./cabang-picker";
import { Field } from "./field";
import { Turnstile } from "./turnstile";
import { WilayahFields } from "./wilayah-fields";

const defaultValues: Partial<PendaftaranInput> = {
  nama: "",
  nik: "",
  tempatLahir: "",
  tanggalLahir: "",
  noHp: "",
  email: "",
  alamat: "",
  kecamatanKode: "",
  desaNama: "",
  sekolah: "",
  website: "",
  persetujuan: false,
};

function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-border px-5 py-6 last:border-b-0 sm:px-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
          {step}
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="sm:pl-10">{children}</div>
    </section>
  );
}

export function PendaftaranForm({
  cabang,
  formToken,
  siteKey,
}: {
  cabang: CabangAktif[];
  formToken: string;
  siteKey: string;
}) {
  const router = useRouter();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  // Ganti key untuk me-render ulang widget setelah submit gagal.
  const [turnstileKey, setTurnstileKey] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function resetCaptcha() {
    setTurnstileToken(null);
    setTurnstileKey((key) => key + 1);
  }

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<PendaftaranInput>({
    resolver: zodResolver(pendaftaranSchema),
    defaultValues,
    mode: "onTouched",
  });

  const kecamatanKode = useWatch({ control, name: "kecamatanKode" }) ?? "";
  const desaNama = useWatch({ control, name: "desaNama" }) ?? "";
  const cabangId = useWatch({ control, name: "cabangId" });
  const cabangTerpilih = cabang.find((item) => item.id === cabangId);

  async function onSubmit(values: PendaftaranInput) {
    setServerError(null);

    if (!turnstileToken) {
      setServerError("Selesaikan verifikasi keamanan (captcha) terlebih dahulu.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/pendaftaran", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          turnstileToken,
          formToken,
          idempotencyKey,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; token?: string; message?: string }
        | null;

      if (response.ok && data?.ok && data.token) {
        router.push(`/pendaftaran/sukses/${data.token}`);
        return;
      }

      setServerError(
        data?.message ??
          "Pendaftaran gagal diproses. Silakan periksa kembali data Anda.",
      );
      resetCaptcha();

      // Kuota/NIK bisa berubah di server: segarkan data kuota terbaru.
      if (response.status === 409) router.refresh();
    } catch {
      setServerError(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.",
      );
      resetCaptcha();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      >
        <FormSection
          step={1}
          title="Data peserta"
          description="Isi sesuai dokumen resmi. NIK hanya boleh digunakan satu kali."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Nama lengkap"
              htmlFor="nama"
              required
              error={errors.nama?.message}
              className="sm:col-span-2"
            >
              <Input
                id="nama"
                autoComplete="name"
                placeholder="Sesuai KTP/KK"
                aria-invalid={Boolean(errors.nama)}
                {...register("nama")}
              />
            </Field>

            <Field
              label="NIK"
              htmlFor="nik"
              required
              hint="16 digit"
              error={errors.nik?.message}
            >
              <Input
                id="nik"
                inputMode="numeric"
                autoComplete="off"
                maxLength={16}
                placeholder="3506xxxxxxxxxxxx"
                aria-invalid={Boolean(errors.nik)}
                {...register("nik")}
              />
            </Field>

            <Field
              label="Jenis kelamin"
              required
              error={errors.jenisKelamin?.message}
            >
              <Controller
                control={control}
                name="jenisKelamin"
                render={({ field }) => (
                  <div
                    role="radiogroup"
                    aria-label="Jenis kelamin"
                    className="grid grid-cols-2 gap-2.5"
                  >
                    {(
                      [
                        { value: "L", label: "Laki-laki" },
                        { value: "P", label: "Perempuan" },
                      ] as const
                    ).map((option) => (
                      <label
                        key={option.value}
                        className={cn(
                          "flex cursor-pointer items-center justify-center rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                          field.value === option.value
                            ? "border-primary bg-primary-soft text-primary"
                            : "border-border bg-card text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value={option.value}
                          checked={field.value === option.value}
                          onChange={() => field.onChange(option.value)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                )}
              />
            </Field>

            <Field
              label="Tempat lahir"
              htmlFor="tempatLahir"
              required
              error={errors.tempatLahir?.message}
            >
              <Input
                id="tempatLahir"
                autoComplete="off"
                placeholder="Contoh: Kediri"
                aria-invalid={Boolean(errors.tempatLahir)}
                {...register("tempatLahir")}
              />
            </Field>

            <Field
              label="Tanggal lahir"
              htmlFor="tanggalLahir"
              required
              error={errors.tanggalLahir?.message}
            >
              <Input
                id="tanggalLahir"
                type="date"
                min="1900-01-01"
                aria-invalid={Boolean(errors.tanggalLahir)}
                {...register("tanggalLahir")}
              />
            </Field>

            <Field
              label="Nomor HP/WhatsApp"
              htmlFor="noHp"
              required
              hint="Aktif"
              error={errors.noHp?.message}
            >
              <Input
                id="noHp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                aria-invalid={Boolean(errors.noHp)}
                {...register("noHp")}
              />
            </Field>

            <Field
              label="Email"
              htmlFor="email"
              hint="Opsional"
              error={errors.email?.message}
            >
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection
          step={2}
          title="Alamat & domisili"
          description="Alamat tempat tinggal saat ini di Kabupaten Kediri."
        >
          <div className="space-y-4">
            <Field
              label="Alamat lengkap"
              htmlFor="alamat"
              required
              hint="Jalan, RT/RW, nomor rumah"
              error={errors.alamat?.message}
            >
              <Textarea
                id="alamat"
                autoComplete="street-address"
                placeholder="Contoh: Jl. Raya Kediri No. 12, RT 02/RW 03, Dusun ..."
                aria-invalid={Boolean(errors.alamat)}
                {...register("alamat")}
              />
            </Field>

            <WilayahFields
              kecamatanKode={kecamatanKode}
              desaNama={desaNama}
              onKecamatanChange={(kode) => {
                setValue("kecamatanKode", kode, { shouldValidate: true });
                setValue("desaNama", "", { shouldValidate: false });
              }}
              onDesaChange={(nama) =>
                setValue("desaNama", nama, { shouldValidate: true })
              }
              errorKecamatan={errors.kecamatanKode?.message}
              errorDesa={errors.desaNama?.message}
            />

            <Field
              label="Sekolah/Instansi"
              htmlFor="sekolah"
              hint="Opsional"
              error={errors.sekolah?.message}
            >
              <Input
                id="sekolah"
                autoComplete="organization"
                placeholder="Nama sekolah, pondok, atau instansi"
                aria-invalid={Boolean(errors.sekolah)}
                {...register("sekolah")}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection
          step={3}
          title="Cabang lomba"
          description="Pilih satu cabang. Cabang dengan kuota penuh tidak dapat dipilih."
        >
          <Controller
            control={control}
            name="cabangId"
            render={({ field }) => (
              <CabangPicker
                cabang={cabang}
                value={field.value}
                onChange={field.onChange}
                error={errors.cabangId?.message}
              />
            )}
          />
        </FormSection>

        <FormSection
          step={4}
          title="Verifikasi & persetujuan"
          description="Pastikan seluruh data sudah benar sebelum mengirim."
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">
                Verifikasi keamanan
              </p>
              <Turnstile
                key={turnstileKey}
                siteKey={siteKey}
                onToken={setTurnstileToken}
              />
            </div>

            <Controller
              control={control}
              name="persetujuan"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                      className="mt-0.5"
                    />
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      Saya menyatakan bahwa data yang saya isi benar dan dapat
                      dipertanggungjawabkan. Saya memahami bahwa{" "}
                      <strong className="font-semibold text-foreground">
                        satu NIK hanya dapat digunakan untuk satu cabang lomba
                      </strong>{" "}
                      dan menyetujui syarat serta ketentuan panitia.
                    </span>
                  </label>
                  {errors.persetujuan?.message && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors.persetujuan.message}
                    </p>
                  )}
                </div>
              )}
            />

            {/* Honeypot: tidak terlihat oleh manusia, diisi bot. */}
            <div
              aria-hidden="true"
              className="absolute top-auto left-[-9999px] h-px w-px overflow-hidden"
            >
              <label htmlFor="website">Website</label>
              <input
                id="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            {serverError && (
              <Alert variant="error">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{serverError}</span>
              </Alert>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Mengirim pendaftaran...
                </>
              ) : (
                <>
                  Kirim Pendaftaran
                  <ArrowRight />
                </>
              )}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="size-3" />
              Data dikirim melalui koneksi aman dan diverifikasi panitia.
            </p>
          </div>
        </FormSection>
      </form>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground">
            Ringkasan pendaftaran
          </h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Cabang lomba</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {cabangTerpilih ? cabangTerpilih.nama : "Belum dipilih"}
              </dd>
            </div>
            {cabangTerpilih && (
              <div>
                <dt className="text-xs text-muted-foreground">Sisa kuota</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-foreground">
                  <Users className="size-4 text-primary" />
                  {formatAngka(cabangTerpilih.sisa)} peserta
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-5 rounded-xl bg-primary-soft p-3.5">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-primary">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              <span>
                Satu NIK hanya untuk satu cabang lomba. Sistem akan menolak
                pendaftaran ganda secara otomatis.
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ClipboardCheck className="size-4 text-primary" />
            Yang perlu disiapkan
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
            <li>• NIK 16 digit yang valid</li>
            <li>• Nomor HP/WhatsApp aktif</li>
            <li>• Alamat domisili di Kabupaten Kediri</li>
            <li>• Data sekolah/instansi (opsional)</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
