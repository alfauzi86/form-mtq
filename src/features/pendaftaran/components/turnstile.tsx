"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/**
 * Widget Turnstile dengan render eksplisit supaya token bisa dibaca lewat
 * callback (bukan mengambil nilai hidden input saat render).
 */
export function Turnstile({
  siteKey,
  onToken,
}: {
  siteKey: string;
  /**
   * Dipanggil setiap token berubah. `null` berarti token belum ada,
   * kedaluwarsa, atau terjadi kesalahan.
   */
  onToken: (token: string | null) => void;
}) {
  const [ready, setReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!ready) return;

    const container = containerRef.current;
    const api = window.turnstile;
    if (!container || !api || widgetIdRef.current) return;

    widgetIdRef.current = api.render(container, {
      sitekey: siteKey,
      action: "pendaftaran",
      theme: "light",
      size: "flexible",
      language: "id",
      callback: (token: string) => onTokenRef.current(token),
      "expired-callback": () => onTokenRef.current(null),
      "error-callback": () => onTokenRef.current(null),
    });

    return () => {
      if (widgetIdRef.current) {
        try {
          api.remove(widgetIdRef.current);
        } catch {
          // widget sudah dilepas oleh Cloudflare
        }
        widgetIdRef.current = null;
      }
    };
  }, [ready, siteKey]);

  return (
    <>
      <Script
        src={SCRIPT_SRC}
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={containerRef} className="min-h-[65px]" />
      <noscript>
        <p className="text-xs text-destructive">
          Aktifkan JavaScript untuk menyelesaikan verifikasi keamanan.
        </p>
      </noscript>
    </>
  );
}
