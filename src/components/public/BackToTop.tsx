"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { smoothScrollTo } from "@/components/animations/SmoothScroll";

/**
 * Tombol melayang "Kembali ke atas" setelah scroll cukup jauh. `compact`: bulat kecil berisi panah saja dan hanya tampil saat
 * pengunjung menggulir ke atas, supaya tidak menutupi harga di tepi kanan (template KARI).
 */
export default function BackToTop({ compact = false }: { compact?: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!compact) setShow(y > 700);
      else if (y <= 700) setShow(false);
      else if (Math.abs(y - last) > 6) setShow(y < last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [compact]);

  return (
    <AnimatePresence>
      {show && (
        <m.button
          type="button"
          onClick={() => smoothScrollTo(0)}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          aria-label={compact ? "Kembali ke atas" : undefined}
          className={`fixed z-30 flex items-center rounded-full bg-white font-semibold text-ink shadow-lg ring-1 ring-ink/10 hover:text-primary ${
            compact ? "bottom-3 right-3 h-11 w-11 justify-center text-lg" : "bottom-5 right-5 gap-2 px-4 py-2.5 text-sm"
          }`}
        >
          <span aria-hidden>↑</span>
          {!compact && " Kembali ke atas"}
        </m.button>
      )}
    </AnimatePresence>
  );
}
