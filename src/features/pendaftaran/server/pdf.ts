import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";

import { kegiatan } from "@/config/kegiatan";
import { site } from "@/config/site";
import { formatTanggal } from "@/lib/utils";
import { getServerEnv } from "@/lib/env";

import type { PendaftaranPublik } from "./queries";

const EMERALD = rgb(13 / 255, 92 / 255, 63 / 255);
const DARK_EMERALD = rgb(9 / 255, 61 / 255, 44 / 255);
const GOLD = rgb(200 / 255, 163 / 255, 74 / 255);
const INK = rgb(0.07, 0.12, 0.1);
const MUTED = rgb(0.36, 0.42, 0.38);
const LINE = rgb(0.85, 0.88, 0.85);
const SOFT = rgb(0.94, 0.96, 0.94);

/** Buang karakter yang tidak didukung font standar PDF (WinAnsi). */
function sanitize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const words = sanitize(text).split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildBuktiPdf(
  pendaftaran: PendaftaranPublik,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const margin = 44;
  const contentWidth = width - margin * 2;

  // ----------------------------------------------------------------- header
  page.drawRectangle({
    x: 0,
    y: height - 156,
    width,
    height: 156,
    color: EMERALD,
  });
  page.drawRectangle({
    x: 0,
    y: height - 160,
    width,
    height: 4,
    color: GOLD,
  });

  page.drawText("BUKTI PENDAFTARAN RESMI", {
    x: margin,
    y: height - 56,
    size: 9,
    font: bold,
    color: rgb(0.9, 0.95, 0.9),
  });

  page.drawText(sanitize(kegiatan.singkatan.toUpperCase()), {
    x: margin,
    y: height - 94,
    size: 34,
    font: bold,
    color: rgb(1, 1, 1),
  });

  page.drawText(
    sanitize(`${kegiatan.nama} Tingkat ${kegiatan.tingkat} Tahun ${kegiatan.tahun}`),
    {
      x: margin,
      y: height - 112,
      size: 10.5,
      font,
      color: rgb(0.92, 0.96, 0.93),
    },
  );

  page.drawText(sanitize(site.nama), {
    x: margin,
    y: height - 128,
    size: 8.5,
    font,
    color: rgb(0.85, 0.9, 0.86),
  });

  // QR code di kanan atas
  const { token } = pendaftaran;
  const appUrl = getServerEnv().APP_URL.replace(/\/$/, "");
  const qrDataUrl = await QRCode.toDataURL(
    `${appUrl}/pendaftaran/sukses/${token}`,
    { margin: 0, width: 260, errorCorrectionLevel: "M" },
  );
  const qrImage = await doc.embedPng(qrDataUrl);
  page.drawImage(qrImage, {
    x: width - margin - 84,
    y: height - 142,
    width: 84,
    height: 84,
  });

  // ------------------------------------------------------- kartu nomor daftar
  const codeTop = height - 196;
  page.drawRectangle({
    x: margin,
    y: codeTop - 86,
    width: contentWidth,
    height: 86,
    color: SOFT,
    borderColor: LINE,
    borderWidth: 1,
  });
  page.drawText("NOMOR PENDAFTARAN", {
    x: margin + 18,
    y: codeTop - 26,
    size: 8,
    font: bold,
    color: MUTED,
  });
  page.drawText(sanitize(pendaftaran.kode), {
    x: margin + 18,
    y: codeTop - 58,
    size: 24,
    font: bold,
    color: EMERALD,
  });
  page.drawText(sanitize(pendaftaran.cabangNama), {
    x: margin + 18,
    y: codeTop - 76,
    size: 9,
    font,
    color: MUTED,
  });

  page.drawText("STATUS", {
    x: width - margin - 120,
    y: codeTop - 26,
    size: 8,
    font: bold,
    color: MUTED,
  });
  page.drawText(sanitize(pendaftaran.status), {
    x: width - margin - 120,
    y: codeTop - 42,
    size: 11,
    font: bold,
    color: DARK_EMERALD,
  });

  // ------------------------------------------------------------------- data
  let y = codeTop - 118;

  page.drawText("DATA PESERTA", {
    x: margin,
    y,
    size: 9,
    font: bold,
    color: EMERALD,
  });
  y -= 10;
  page.drawLine({
    start: { x: margin, y },
    end: { x: width - margin, y },
    thickness: 1,
    color: LINE,
  });
  y -= 22;

  const rows: Array<[string, string]> = [
    ["Nama lengkap", pendaftaran.nama],
    ["NIK", pendaftaran.nikMasked],
    ["Jenis kelamin", pendaftaran.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"],
    [
      "Tempat, tanggal lahir",
      `${pendaftaran.tempatLahir}, ${formatTanggal(pendaftaran.tanggalLahir, {
        dateStyle: "long",
      })}`,
    ],
    ["Nomor HP/WhatsApp", pendaftaran.noHp],
    ["Email", pendaftaran.email ?? "-"],
    [
      "Alamat",
      `${pendaftaran.alamat}, ${pendaftaran.desaNama}, Kec. ${pendaftaran.kecamatanNama}, Kab. Kediri`,
    ],
    ["Sekolah/Instansi", pendaftaran.sekolah ?? "-"],
    ["Cabang lomba", `${pendaftaran.cabangNama} (${pendaftaran.cabangKelompok})`],
    [
      "Tanggal mendaftar",
      formatTanggal(pendaftaran.createdAt, {
        dateStyle: "long",
        timeStyle: "short",
      }),
    ],
  ];

  const labelWidth = 128;
  const valueWidth = contentWidth - labelWidth - 12;

  for (const [label, value] of rows) {
    const lines = wrapText(value, font, 9.5, valueWidth);
    const rowHeight = Math.max(20, lines.length * 13);

    page.drawText(sanitize(label), {
      x: margin,
      y: y - 2,
      size: 8.5,
      font,
      color: MUTED,
    });

    lines.forEach((line, index) => {
      page.drawText(line, {
        x: margin + labelWidth,
        y: y - 2 - index * 13,
        size: 9.5,
        font,
        color: INK,
      });
    });

    y -= rowHeight;
    page.drawLine({
      start: { x: margin, y: y + 6 },
      end: { x: width - margin, y: y + 6 },
      thickness: 0.5,
      color: LINE,
    });
    y -= 8;
  }

  // ---------------------------------------------------------------- catatan
  const noteY = Math.max(120, y - 12);
  page.drawRectangle({
    x: margin,
    y: noteY - 54,
    width: contentWidth,
    height: 54,
    color: SOFT,
  });
  const notes = [
    "Simpan dokumen ini sebagai bukti pendaftaran yang sah.",
    "Nomor pendaftaran wajib ditunjukkan saat verifikasi ulang oleh panitia.",
    "Data NIK ditampilkan sebagian untuk menjaga privasi peserta.",
  ];
  page.drawText("CATATAN", {
    x: margin + 12,
    y: noteY - 18,
    size: 8,
    font: bold,
    color: EMERALD,
  });
  notes.forEach((note, index) => {
    page.drawText(sanitize(`- ${note}`), {
      x: margin + 12,
      y: noteY - 30 - index * 9,
      size: 7.3,
      font,
      color: MUTED,
    });
  });

  // ------------------------------------------------------------------ footer
  page.drawText(
    sanitize(
      `Diterbitkan otomatis oleh portal ${site.nama}. Verifikasi: ${appUrl}/pendaftaran/sukses/${token}`,
    ),
    {
      x: margin,
      y: 60,
      size: 7,
      font,
      color: MUTED,
    },
  );
  page.drawText(
    sanitize(`${site.kontak.alamat} - ${site.kontak.telepon}`),
    {
      x: margin,
      y: 48,
      size: 7,
      font,
      color: MUTED,
    },
  );
  page.drawLine({
    start: { x: margin, y: 42 },
    end: { x: width - margin, y: 42 },
    thickness: 0.5,
    color: LINE,
  });
  page.drawText(
    sanitize(`${kegiatan.namaLengkap} - ${kegiatan.penyelenggara}`),
    {
      x: margin,
      y: 30,
      size: 7,
      font,
      color: MUTED,
    },
  );

  return doc.save();
}
