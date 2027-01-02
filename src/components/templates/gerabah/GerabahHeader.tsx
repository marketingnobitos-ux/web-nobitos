"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BranchStatus, { type BranchHoursInfo } from "@/components/templates/gerabah/BranchStatus";
import { GERABAH_NAV, InstagramIcon, TikTokIcon, WRAP } from "@/components/templates/gerabah/shared";
import { trackName } from "@/lib/track";

type Props = {
  brandName: string;
  logoUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  branches: BranchHoursInfo[];
};

/** Header berlatar arang buram: menyatu dengan halaman di atas, tetap terbaca saat digulir. Di HP, menu membuka satu layar penuh. */
export default function GerabahHeader({ brandName, logoUrl, instagramUrl, tiktokUrl, branches }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // Selama menu HP terbuka: halaman di belakang tidak ikut bergulir, Escape menutup.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-40 text-white transition-colors duration-500 ${open ? "bg-[var(--gr-char)]" : "bg-[rgb(18_12_10/0.82)] backdrop-blur-xl"}`}
    >
      <div className={`${WRAP} flex h-[68px] items-center justify-between gap-6 md:h-20`}>
        <Link href="/" aria-label={`${brandName}, ke Beranda`} className="flex min-w-0 items-center gap-3">
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" width={44} height={44} className="h-10 w-10 shrink-0 rounded-full object-contain md:h-11 md:w-11" />
          )}
          <span className="truncate text-[15px] font-semibold tracking-[-0.015em] md:text-base">{brandName}</span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-9 text-[15px] font-medium md:flex">
          {GERABAH_NAV.filter((item) => item.href !== "/").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`py-2 transition-colors duration-300 ${isActive(item.href) ? "text-[var(--gr-bara)]" : "text-[var(--gr-soft)] hover:text-white"}`}
            >
              {item.label}
            </Link>
          ))}
          {branches.length > 0 && (
            <Link
              href="/cabang"
              data-track={trackName("cabang")}
              className="min-w-[10.25rem] rounded-full bg-white/[0.08] px-4 py-2.5 text-[14px] transition-colors duration-300 hover:bg-white/[0.14]"
            >
              <BranchStatus branches={branches} className="justify-center" />
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="gr-menu"
          aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
          className="-mr-2.5 grid h-11 w-11 shrink-0 place-items-center md:hidden"
        >
          <span aria-hidden className="relative block h-3 w-6">
            <span className={`absolute inset-x-0 top-0 h-[2px] rounded bg-white transition-transform duration-500 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
            <span className={`absolute inset-x-0 bottom-0 h-[2px] rounded bg-white transition-transform duration-500 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      <nav
        id="gr-menu"
        aria-label="Navigasi HP"
        inert={!open}
        className={`absolute inset-x-0 top-full flex h-[calc(100dvh-68px)] flex-col justify-between overflow-y-auto bg-[var(--gr-char)] px-5 pb-10 pt-6 transition-[opacity,visibility] duration-300 md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul>
          {GERABAH_NAV.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                style={{ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" }}
                className={`gr-display block py-2.5 text-[44px] transition-[transform,opacity] duration-500 ${open ? "opacity-100" : "translate-y-5 opacity-0"} ${
                  isActive(item.href) ? "text-[var(--gr-bara)]" : ""
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <BranchStatus branches={branches} variant="stack" className="text-[15px] text-[var(--gr-soft)]" />
          <div className="mt-7 flex gap-6">
            {instagramUrl && (
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className="flex min-h-11 items-center gap-2 font-medium">
                <InstagramIcon /> Instagram
              </a>
            )}
            {tiktokUrl && (
              <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("tiktok")} className="flex min-h-11 items-center gap-2 font-medium">
                <TikTokIcon /> TikTok
              </a>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
