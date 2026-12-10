import { NextResponse } from "next/server";

import { buildBuktiPdf } from "@/features/pendaftaran/server/pdf";
import { getPendaftaranByToken } from "@/features/pendaftaran/server/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const pendaftaran = await getPendaftaranByToken(token);

  if (!pendaftaran) {
    return NextResponse.json(
      { ok: false, message: "Data pendaftaran tidak ditemukan." },
      { status: 404, headers: { "cache-control": "no-store" } },
    );
  }

  const pdf = await buildBuktiPdf(pendaftaran);
  const filename = `Bukti-Pendaftaran-${pendaftaran.kode}.pdf`;

  return new Response(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
