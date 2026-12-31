"use client";
// Pembuka Beranda: empat blok warna penuh. Sajian diam di layar (sticky) sementara blok bergulir di belakangnya, dan
// piringnya turun dan setiap blok menjatuhkan satu sajian: piring kari, nasi, sambal, bawang goreng. Posisi gulir ditulis ke variabel CSS;
// geraknya sendiri ada di tpl-kari.css.
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Judul, Photo } from "@/components/templates/kari/shared";
import { KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { formatRupiah } from "@/lib/format";
import { trackName } from "@/lib/track";

type Step = { title: string; body: string; ghost: string; item?: { name: string; price: number } };
type Props = {
  hero: { title: string; body: string; ghost: string; ctaMenu: string; ctaLokasi: string };
  steps: Step[];
  /** Teks melengkung di samping sajian pada blok terakhir. `place` hanya di desktop, di HP busurnya tidak muat. */
  arc: { place: string; hours?: string | null };
};

const START = { "--p": 0, "--q1": 0, "--q2": 0, "--q3": 0 } as CSSProperties;
const LAST = 3;
const COLORS = ["kr-oranye", "", "kr-oranye", ""];

export default function KariStack({ hero, steps, arc }: Props) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // HP: teks blok baru muncul belakangan (setelah lewat sajian), jadi animasi katanya juga mulai belakangan.
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let now = -1;
    let frame = 0;

    const target = () => {
      const panel = el.querySelector<HTMLElement>("[data-panel]");
      if (!panel) return 0;
      const head = parseFloat(getComputedStyle(el).getPropertyValue("--kr-kepala")) || 0;
      return Math.min(LAST, Math.max(0, (head - el.getBoundingClientRect().top) / panel.offsetHeight));
    };
    const draw = () => {
      const to = target();
      // Kejar posisi gulir sedikit demi sedikit supaya geraknya halus juga dengan roda tetikus.
      now = now < 0 || calm.matches ? to : now + (to - now) * 0.16;
      if (Math.abs(to - now) < 0.002) now = to;
      const active = Math.min(LAST, Math.floor(now + (wide.matches ? 0.5 : 0.28)));
      el.style.setProperty("--p", (calm.matches ? active : now).toFixed(4));
      for (let i = 1; i <= LAST; i++) {
        // Sajian ke-i jatuh dari atas selama bloknya naik dan mendarat tepat sebelum blok itu memenuhi layar.
        const raw = calm.matches ? Number(active >= i) : Math.min(1, Math.max(0, (now - i + 0.8) / 0.72));
        el.style.setProperty(`--q${i}`, (1 - (1 - raw) ** 3).toFixed(4));
      }
      setStep(active);
      frame = now === to ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  const panels: Step[] = [{ title: hero.title, body: hero.body, ghost: hero.ghost }, ...steps];
  return (
    <section ref={root} data-langkah={step} style={START} aria-label="Seporsi Ayam Goreng Kari" className="relative">
      <noscript>
        <style>{".tpl-kari .kr-teks{opacity:1!important}.tpl-kari :is(.kr-tambahan,.kr-utama){opacity:1!important;transform:none!important}.tpl-kari .kr-lengkung{opacity:1!important;rotate:none!important}"}</style>
      </noscript>

      {panels.map((p, i) => {
        const Title = i === 0 ? "h1" : "h2";
        return (
          <div key={i} data-panel={i} className={`kr-panel kr-blok ${COLORS[i]} flex pt-[clamp(20px,4.5svh,44px)] lg:items-center lg:pt-0`} style={{ "--i": i } as CSSProperties}>
            <p aria-hidden className="kr-bayang">
              {p.ghost.split(" ").map((w) => (
                <span key={w} className="block">
                  {w}
                </span>
              ))}
            </p>
            <div className="kr-wrap relative">
              <div data-aktif={step === i} className="kr-teks lg:max-w-[43%]">
                <Title className="kr-judul text-[clamp(32px,min(11.4vw,5.4svh),64px)] lg:text-[clamp(46px,min(5.5vw,11svh),88px)]">
                  <Judul text={p.title} />
                </Title>
                <p className="kr-susul mt-4 max-w-[34ch] text-[19px] lg:max-w-[27ch] leading-snug [.kr-oranye_&]:font-bold lg:mt-6 lg:text-2xl lg:!font-normal">{p.body}</p>
                {i === 0 ? (
                  <div className="kr-susul mt-5 flex flex-wrap gap-2.5 lg:mt-8 lg:gap-3">
                    <Link href="/menu" data-track={trackName("menu")} className="kr-tombol">
                      {hero.ctaMenu}
                    </Link>
                    <Link href="/cabang" data-track={trackName("cabang")} className="kr-tombol kr-tombol-garis">
                      {hero.ctaLokasi}
                    </Link>
                  </div>
                ) : (
                  p.item && (
                    <p className="kr-susul kr-garis-atas mt-5 inline-flex min-w-[260px] items-baseline justify-between gap-8 pt-3 text-[19px] lg:mt-9">
                      <span className="[.kr-oranye_&]:font-bold">{p.item.name}</span>
                      <b className="tabular-nums text-[var(--kr-tebal)]">{formatRupiah(p.item.price)}</b>
                    </p>
                  )
                )}
              </div>
            </div>
          </div>
        );
      })}

      <div className="pointer-events-none absolute inset-0 z-10 overflow-x-clip">
        <div className="kr-panggung">
          <div className="kr-kotak">
            <div className="kr-lapis kr-tambahan kr-isi-1 left-[54%] top-[4%] w-[45%]">
              <Photo photo={KARI_PHOTOS.nasi} sizes="(min-width: 1024px) 24vw, 42vw" early className="kr-sajian h-auto w-full" />
            </div>
            <div className="kr-lapis kr-utama">
              <div className="kr-sajian">
                <div className="kr-letak">
                  <div className="kr-denyut">
                    <Photo photo={KARI_PHOTOS.piring} sizes="(min-width: 1024px) 46vw, 86vw" priority className="h-auto w-full" />
                  </div>
                </div>
              </div>
            </div>
            <div className="kr-lapis kr-tambahan kr-isi-2 left-[74%] top-[52%] w-[24%]">
              <Photo photo={KARI_PHOTOS.sambal} sizes="(min-width: 1024px) 13vw, 24vw" early className="kr-sajian h-auto w-full" />
            </div>
            <div className="kr-lapis kr-tambahan kr-isi-3 left-[60%] top-[74%] w-[23%]">
              <Photo photo={KARI_PHOTOS.bawang} sizes="(min-width: 1024px) 12vw, 23vw" early className="kr-sajian h-auto w-full" />
            </div>
            {/* Busur berpusat di piring (32, 61), di ruang kosong kiri atas agar terbaca tegak penuh dari kiri ke kanan. */}
            <svg aria-hidden viewBox="0 0 100 100" className="kr-lengkung absolute inset-0 h-full w-full overflow-visible">
              <path id="kr-busur" d="M -3.5 65.4 A 35.8 35.8 0 0 1 56.4 34.8" fill="none" />
              <text fill="currentColor" fontWeight="700" className="text-[3.2px] lg:text-[2.8px]">
                <textPath href="#kr-busur" startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                  {arc.hours && <tspan className="hidden lg:inline">{`${arc.place} · `}</tspan>}
                  {arc.hours ?? arc.place}
                </textPath>
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
