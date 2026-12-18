"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { InstagramIcon, TUNGKU_NAV, TikTokIcon, WRAP, Wordmark } from "@/components/templates/tungku/shared";
import { trackName } from "@/lib/track";

type Props = {
  brandName: string;
  logoUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
};

/** Logo kecil di tengah header (logo bulat dari Brand.logoUrl, cadangan: nama brand teks). */
function HeaderLogo({ logoUrl, brandName }: { logoUrl: string | null; brandName: string }) {
  if (!logoUrl) return <Wordmark />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logoUrl} alt={`Logo ${brandName}`} width={36} height={36} className="h-9 w-9 rounded-full" />;
}

const BAR = `${WRAP} grid h-14 grid-cols-[44px_1fr_44px] items-center`;

/**
 * Header tipis: ikon Instagram di kiri, logo kecil di tengah, hamburger di kanan.
 * Beranda: transparan (ikon marun) menumpang di atas hero, lalu berubah marun solid dengan transisi halus setelah
 * di-scroll. Halaman lain: marun solid sejak awal.
 * Hamburger membuka menu layar penuh (Beranda, Cerita, Menu, Cabang). Escape / tombol tutup / pindah halaman menutupnya.
 */
export default function TungkuHeader({ brandName, logoUrl, instagramUrl, tiktokUrl }: Props) {
  const pathname = usePathname().replace(/^\/preview\/[^/]+/, "") || "/";
  const [open, setOpen] = useState(false);
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!home) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);
  const solid = !home || scrolled;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  // Menu terbuka: kunci scroll halaman (termasuk Lenis), fokus ke link pertama, Escape menutup.
  useEffect(() => {
    if (!open) return;
    const lenis = (window as { __lenis?: Lenis }).__lenis;
    const root = document.documentElement;
    const toggle = toggleRef.current;
    root.style.overflow = "hidden";
    lenis?.stop();
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      data-solid={solid}
      className={`${home ? "fixed inset-x-0" : "sticky"} top-0 z-40 transition-[background-color,color,box-shadow] duration-500 ease-out motion-reduce:transition-none ${
        solid ? "bg-brand text-paper shadow-[0_1px_0_rgb(0_0_0/0.06)]" : "bg-transparent text-brand"
      }`}
    >
      <div className={BAR}>
        {instagramUrl ? (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            data-track={trackName("ig")}
            className="-ml-3 flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-70"
          >
            <InstagramIcon className="h-[18px] w-[18px]" />
          </a>
        ) : (
          <span />
        )}
        <Link href="/" aria-label={`${brandName}, ke Beranda`} className="justify-self-center">
          <HeaderLogo logoUrl={logoUrl} brandName={brandName} />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="tk-menu"
          aria-label="Buka menu navigasi"
          onClick={() => setOpen(true)}
          className="-mr-3 flex h-11 w-11 flex-col items-center justify-center gap-[5px] justify-self-end transition-opacity hover:opacity-70"
        >
          <span aria-hidden className="block h-px w-[22px] bg-current" />
          <span aria-hidden className="block h-px w-[22px] bg-current" />
          <span aria-hidden className="block h-px w-[22px] bg-current" />
        </button>
      </div>

      {open && (
        <div id="tk-menu" role="dialog" aria-modal="true" aria-label="Menu navigasi" data-lenis-prevent className="tk-menu fixed inset-0 z-50 flex flex-col bg-paper text-ink">
          <div className="bg-brand text-paper">
            <div className={BAR}>
              <span />
              <span className="justify-self-center">
                <HeaderLogo logoUrl={logoUrl} brandName={brandName} />
              </span>
              <button
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={() => setOpen(false)}
                className="relative -mr-3 h-11 w-11 justify-self-end transition-opacity hover:opacity-70"
              >
                <span aria-hidden className="absolute left-[11px] top-1/2 block h-px w-[22px] rotate-45 bg-current" />
                <span aria-hidden className="absolute left-[11px] top-1/2 block h-px w-[22px] -rotate-45 bg-current" />
              </button>
            </div>
          </div>

          <nav aria-label="Navigasi utama" className="flex flex-1 items-center justify-center overflow-y-auto py-10">
            <ul className="flex flex-col items-center gap-8 md:gap-10">
              {TUNGKU_NAV.map((item, i) => (
                <li key={item.href} className="tk-menu-item" style={{ "--i": i } as React.CSSProperties}>
                  <Link
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`tk-caps text-[clamp(26px,5vw,44px)] tracking-[0.14em] transition-colors hover:text-brand ${isActive(item.href) ? "text-brand" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {(instagramUrl || tiktokUrl) && (
            <div className="flex justify-center gap-8 pb-10 text-sm">
              {instagramUrl && (
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className="flex items-center gap-2 hover:text-brand">
                  <InstagramIcon /> Instagram
                </a>
              )}
              {tiktokUrl && (
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("tiktok")} className="flex items-center gap-2 hover:text-brand">
                  <TikTokIcon /> TikTok
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
