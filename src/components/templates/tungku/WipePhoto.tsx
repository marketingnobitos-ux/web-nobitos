"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";

type Props = {
  /** Kelas wadah, termasuk rasio (mis. "aspect-[21/9] w-full"). */
  className?: string;
  children: React.ReactNode;
};

/**
 * Foto Cerita: terbuka dengan wipe dari bawah (clip-path) saat masuk layar, lalu parallax saat di-scroll
 * (geser total 20% tinggi wadah). Anak (foto) harus mengisi penuh (h-full w-full object-cover).
 * prefers-reduced-motion: foto langsung tampil, tanpa wipe & parallax (dimatikan lewat CSS .tk-wipe supaya markup
 * server & klien sama, tanpa hydration mismatch).
 */
export default function WipePhoto({ className = "", children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <m.div
      ref={ref}
      data-reveal
      className={`tk-wipe relative overflow-hidden ${className}`}
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
    >
      <m.div style={{ y }} className="absolute inset-x-0 -top-[12%] h-[124%] will-change-transform">
        {children}
      </m.div>
    </m.div>
  );
}
