import type { ComponentProps } from "react";
import { Inter } from "next/font/google";
import "@/styles/tpl-gerabah.css";

// Template Gerabah (Ayam Panggang Wicaksono, "Bara & Asap"). Satu file Inter variabel dengan sumbu opsz:
// ukuran besar otomatis berbentuk Inter Display, sama dengan huruf di Feed IG & Sampul Facebook.
const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  preload: false,
  variable: "--font-apw-inter",
});

export default function GerabahFrame({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={`${inter.variable} tpl-gerabah ${className ?? ""}`} />;
}
