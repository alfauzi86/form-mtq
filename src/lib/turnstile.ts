import { randomUUID } from "node:crypto";

import { getServerEnv } from "./env";

type TurnstileResponse = {
  success: boolean;
  "error-codes"?: string[];
  action?: string;
  hostname?: string;
  challenge_ts?: string;
};

export type TurnstileResult =
  | { success: true }
  | { success: false; reason: string };

/**
 * Verifikasi token Turnstile di server (wajib — widget saja tidak cukup).
 * Dokumen: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */
export async function verifyTurnstile(
  token: string | undefined,
  remoteIp?: string,
): Promise<TurnstileResult> {
  if (!token) return { success: false, reason: "captcha-missing" };

  const env = getServerEnv();
  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET_KEY,
    response: token,
    idempotency_key: randomUUID(),
  });
  if (remoteIp && remoteIp !== "unknown") {
    body.set("remoteip", remoteIp);
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body,
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return { success: false, reason: "captcha-unavailable" };
    }

    const result = (await response.json()) as TurnstileResponse;
    if (!result.success) {
      const codes = result["error-codes"]?.join(",") ?? "unknown";
      return { success: false, reason: `captcha-failed:${codes}` };
    }

    // Token dari widget yang salah bisa saja valid; pastikan action-nya cocok.
    if (result.action && result.action !== "pendaftaran") {
      return { success: false, reason: "captcha-action-mismatch" };
    }

    return { success: true };
  } catch (error) {
    console.error("[turnstile] verifikasi gagal", error);
    return { success: false, reason: "captcha-unavailable" };
  }
}
