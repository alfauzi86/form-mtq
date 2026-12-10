import { getServerEnv } from "./env";

export function getClientIp(headers: Headers) {
  // Vercel mengisi x-real-ip dengan IP klien yang tidak bisa dipalsukan.
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

/**
 * Cegah CSRF / request lintas situs. Browser selalu mengirim header Origin
 * untuk POST, jadi request tanpa Origin kita tolak.
 */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }

  const allowed = new Set<string>();
  const host = request.headers.get("host");
  if (host) allowed.add(host);

  try {
    allowed.add(new URL(getServerEnv().APP_URL).host);
  } catch {
    // APP_URL tidak valid — getServerEnv sudah memvalidasi, ini hanya jaring aman.
  }

  return allowed.has(originHost);
}

export function isJsonRequest(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  return contentType.toLowerCase().startsWith("application/json");
}
