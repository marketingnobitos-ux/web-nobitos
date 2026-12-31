import type { ComponentProps } from "react";
import { Inter } from "next/font/google";
import "@/styles/tpl-kari.css";

// Perangkat Apple memakai San Francisco bawaan sistem (lihat font-family di tpl-kari.css). Inter hanya cadangan untuk
// Android & Windows; tanpa preload, jadi perangkat Apple tidak ikut mengunduhnya.
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], display: "swap", preload: false, variable: "--font-inter" });

export default function KariFrame({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={`${inter.variable} tpl-kari ${className ?? ""}`} />;
}
