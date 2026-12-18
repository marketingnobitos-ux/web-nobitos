"use client";

import { m } from "framer-motion";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Jeda (detik) untuk efek bertahap (stagger). */
  delay?: number;
  as?: "div" | "section" | "li" | "article";
  style?: React.CSSProperties;
};

/**
 * Reveal khusus template Tungku: fade + geser 40px, 0.8 detik, sekali saat masuk layar.
 * Reveal bersama (components/animations/Reveal) tidak diubah supaya brand lain tetap sama.
 * prefers-reduced-motion: MotionConfig di layout mematikan geseran, tinggal fade. Tanpa JS: NoScriptReveal.
 */
export default function TkReveal({ children, className, delay = 0, as = "div", style }: Props) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      style={style}
      data-reveal
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 0.61, 0.36, 1], delay }}
    >
      {children}
    </Tag>
  );
}
