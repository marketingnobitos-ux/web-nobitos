"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";

/**
 * Foto hero: membesar pelan 1.08 -> 1.0 saat dimuat (CSS .tk-hero-zoom) dan parallax tipis (maks. 10%) saat di-scroll.
 * Keduanya mati saat prefers-reduced-motion (lewat CSS, supaya markup server & klien sama).
 * Wadah dibuat 110% tinggi supaya tidak ada celah di atas.
 */
export default function HeroParallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <m.div style={{ y }} className="tk-parallax absolute inset-x-0 -top-[10%] bottom-0 will-change-transform">
        <div className="tk-hero-zoom h-full w-full">{children}</div>
      </m.div>
    </div>
  );
}
