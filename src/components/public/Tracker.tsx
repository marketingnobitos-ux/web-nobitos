"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { afterLoad } from "@/lib/after-load";

type Payload = { type: "pageview" | "click"; path: string; target?: string; referrer?: string; brandSlug: string };

function send(payload: Payload, leaving = false) {
  // Saat halaman ditutup / ditinggal, sendBeacon paling andal terkirim. text/plain supaya tidak butuh preflight;
  // route membaca body sebagai teks lalu JSON.parse.
  if (leaving && typeof navigator.sendBeacon === "function") {
    const body = new Blob([JSON.stringify(payload)], { type: "text/plain;charset=UTF-8" });
    if (navigator.sendBeacon("/api/track", body)) return;
  }
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true, // tetap terkirim walau halaman berpindah
    credentials: "same-origin",
  }).catch(() => {});
}

/**
 * Script tracking first-party (PRD Bagian 11):
 * - pageview setiap kali path berubah,
 * - click untuk elemen yang punya atribut data-track.
 */
export default function Tracker({ brandSlug }: { brandSlug: string }) {
  const pathname = usePathname();
  const last = useRef<{ path: string; at: number } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    // Cegah pageview ganda (React StrictMode menjalankan effect 2x di dev).
    const now = Date.now();
    if (last.current?.path === pathname && now - last.current.at < 1000) return;
    last.current = { path: pathname, at: now };

    const referrer = first.current ? document.referrer || undefined : undefined;
    first.current = false;

    // Pageview dikirim setelah halaman selesai dimuat, jadi tidak ikut berebut jaringan dengan tampilan pertama.
    // Tapi kalau tamu menutup tab, pindah aplikasi, atau pindah halaman sebelum itu, pageview tetap dikirim
    // saat itu juga (sekali saja), supaya kunjungan singkat dari sinyal HP lemah ikut terhitung.
    let sent = false;
    const flush = (leaving: boolean) => {
      if (sent) return;
      sent = true;
      send({ type: "pageview", path: pathname, referrer, brandSlug }, leaving);
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") flush(true);
    };
    const onPageHide = () => flush(true);
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    const cancel = afterLoad(() => flush(false));
    return () => {
      cancel();
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      flush(false); // path berubah sebelum halaman selesai dimuat: pageview lama tetap dihitung
    };
  }, [pathname, brandSlug]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.("[data-track]");
      const target = el?.getAttribute("data-track");
      if (target) send({ type: "click", target, path: window.location.pathname, brandSlug });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [brandSlug]);

  return null;
}
