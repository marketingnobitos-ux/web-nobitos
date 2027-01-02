// Bagian bersama template Gerabah (Ayam Panggang Wicaksono, "Bara & Asap").
import Link from "next/link";
import type { GerabahPhoto } from "@/data/brands/apw-gerabah";
import type { DayHours } from "@/lib/hours";
import { imageSrcSet } from "@/lib/image";

/** Navigasi utama. Di header desktop, Beranda cukup lewat logo. */
export const GERABAH_NAV = [
  { href: "/", label: "Beranda" },
  { href: "/menu", label: "Menu" },
  { href: "/cerita", label: "Cerita" },
  { href: "/cabang", label: "Cabang" },
] as const;

export const WRAP = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

/** Ukuran judul section. */
export const H2 = "gr-display text-[clamp(34px,4.6vw,64px)]";

const harga = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 25000 -> "25.000". */
export function formatHarga(value: number): string {
  return harga.format(value);
}

/** "1/4 ekor · dada / paha" -> "¼ ekor · dada / paha". */
export function formatPortion(portion: string): string {
  return portion.replace("1/4", "¼").replace("1/2", "½");
}

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/** Ringkasan jam 7 hari untuk label. */
export function hoursSummary(hours: DayHours[]): { range: string; days: string } | null {
  const counts = new Map<string, number>();
  for (const h of hours) {
    if (h.isClosed || !h.opens || !h.closes) continue;
    const key = `${h.opens}–${h.closes}`.replaceAll(":", ".");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const [range] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
  if (!range) return null;
  const closed = hours
    .filter((h) => h.isClosed)
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
    .map((h) => DAY_NAMES[h.dayOfWeek - 1]);
  return { range, days: closed.length ? `${closed.join(" & ")} libur` : "Setiap hari" };
}

/** Slug anchor kategori menu. */
export function categoryAnchor(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Foto dalam bingkai: membesar pelan mengikuti gulir. `className` mengatur rasio & sudut bingkai. */
export function Photo({ photo, className = "", sizes, priority = false }: { photo: GerabahPhoto; className?: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`gr-foto ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        srcSet={imageSrcSet(photo.src)}
        sizes={sizes}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? undefined : "async"}
      />
    </div>
  );
}

type ActionProps = { href: string; track?: string; external?: boolean; className?: string; children: React.ReactNode };

function Action({ href, track, external, className, children }: ActionProps) {
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" data-track={track} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} data-track={track} className={className}>
      {children}
    </Link>
  );
}

/** Tombol utama oranye bara. Cukup satu per layar. */
export function Button({ children, className = "", ...props }: ActionProps) {
  return (
    <Action {...props} className={`gr-btn ${className}`}>
      {children}
    </Action>
  );
}

/** Ajakan kedua: tautan teks bergaris bawah. */
export function TextLink({ children, className = "", ...props }: ActionProps) {
  return (
    <Action {...props} className={`gr-link ${className}`}>
      <span>{children}</span>
      {props.external ? <ArrowUpRight /> : <ArrowIcon />}
    </Action>
  );
}

/** Pembuka halaman Menu, Cerita, dan Cabang. */
export function PageHero({ title, lead, children }: { title: string[]; lead?: string; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="page-title" className={`${WRAP} pb-12 pt-14 md:pb-20 md:pt-24`}>
      <h1 id="page-title" className="gr-display text-[clamp(48px,8.4vw,120px)]">
        {title.join(" ")}
      </h1>
      {lead && <p className="mt-6 max-w-[56ch] text-[17px] leading-[1.65] text-[var(--gr-soft)] md:mt-8 md:text-[19px]">{lead}</p>}
      {children}
    </section>
  );
}

export function ArrowIcon({ className = "h-3 w-[18px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M0 6h18M13 1l5 5-5 5" />
    </svg>
  );
}

export function ArrowUpRight({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
      <path d="M2 10L10 2M4 2h6v6" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className={className}>
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3c.4 2.6 2.2 4.4 5 4.6" />
    </svg>
  );
}
