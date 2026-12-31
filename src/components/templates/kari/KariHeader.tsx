"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KARI_NAV } from "@/components/templates/kari/shared";
import { KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";

type Props = { brandName: string; info: { place: string; hours: string | null } | null };

/** Header krem yang ikut menempel di atas: logo, tiga tautan bergaris miring, dan (desktop) alamat & jam singkat. */
export default function KariHeader({ brandName, info }: Props) {
  const pathname = usePathname();
  const { logo } = KARI_PHOTOS;
  return (
    <header className="sticky top-0 z-40 h-[var(--kr-kepala)] border-b border-[var(--kr-garis)] bg-[var(--kr-krem)]">
      <div className="kr-wrap flex h-full items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label={`${brandName}, ke Beranda`} className="shrink-0 justify-self-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} alt="" width={logo.width} height={logo.height} className="h-auto w-[108px] md:w-[146px]" />
        </Link>
        <nav aria-label="Navigasi utama">
          <ul className="flex items-center">
            {KARI_NAV.map((item, i) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="opacity-40">
                      /
                    </span>
                  )}
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center px-1.5 text-[15px] min-[360px]:px-2 decoration-[var(--kr-oranye)] decoration-2 underline-offset-[7px] hover:underline md:px-4 md:text-base ${active ? "font-bold underline" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {info && (
          <p className="hidden justify-self-end text-right text-sm leading-snug lg:block">
            <span className="block font-bold">{info.place}, Cirebon</span>
            {info.hours}
          </p>
        )}
      </div>
    </header>
  );
}
