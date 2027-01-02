"use client";
// Pilihan cabang di Beranda: daftar di kiri, satu peta di kanan yang berganti halus. Di HP peta ikut terbuka di bawah namanya.
import { useState } from "react";
import { smoothScrollTo } from "@/components/animations/SmoothScroll";
import OpenBadge from "@/components/public/OpenBadge";
import { TextLink } from "@/components/templates/gerabah/shared";
import type { DayHours } from "@/lib/hours";

export type PickerBranch = {
  key: string;
  name: string;
  address: string;
  landmark: string | null;
  summary: { range: string; days: string } | null;
  hours: DayHours[] | null;
  mapsHref: string;
  track: string;
};

/** Jarak aman di bawah header yang menempel. */
const HEADER_GAP = 96;

export default function GerabahBranchPicker({ branches, maps }: { branches: PickerBranch[]; maps: React.ReactNode[] }) {
  const [active, setActive] = useState(0);

  // Panel di atas pilihan ikut menutup, jadi daftar naik. Kalau nama cabang akan hilang di balik header, gulir mengikutinya.
  const choose = (i: number, button: HTMLElement) => {
    const closing = i > active ? (document.getElementById(`lokasi-${branches[active].key}`)?.offsetHeight ?? 0) : 0;
    const top = button.getBoundingClientRect().top - closing;
    setActive(i);
    if (top < HEADER_GAP) smoothScrollTo(window.scrollY + top - HEADER_GAP);
  };

  return (
    <div className="grid gap-x-16 lg:grid-cols-[1fr_0.95fr] xl:gap-x-24">
      <ul className="border-t border-[var(--gr-line)]">
        {branches.map((b, i) => {
          const open = i === active;
          return (
            <li key={b.key} className="border-b border-[var(--gr-line)]">
              <h3>
                <button
                  type="button"
                  onClick={(e) => choose(i, e.currentTarget)}
                  aria-expanded={open}
                  aria-controls={`lokasi-${b.key}`}
                  className="group flex w-full items-baseline justify-between gap-4 py-5 text-left md:py-6"
                >
                  <span
                    className={`gr-heading text-[clamp(26px,3vw,40px)] transition-colors duration-500 ${open ? "text-white" : "text-white/45 group-hover:text-white/80"}`}
                  >
                    {b.name}
                  </span>
                  {b.summary && (
                    <span className={`shrink-0 text-[15px] tabular-nums transition-colors duration-500 md:text-base ${open ? "text-[var(--gr-bara)]" : "text-[var(--gr-dim)]"}`}>
                      {b.summary.range}
                    </span>
                  )}
                </button>
              </h3>
              <div id={`lokasi-${b.key}`} className="gr-lipat" data-open={open}>
                <div>
                  <div className="pb-7">
                    <p className="max-w-[46ch] text-base leading-[1.6] text-[var(--gr-soft)]">{b.address}</p>
                    {b.landmark && <p className="mt-1 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--gr-dim)]">{b.landmark}</p>}
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-[var(--gr-soft)]">
                      {b.summary && <span>{b.summary.days}</span>}
                      {b.hours && <OpenBadge hours={b.hours} />}
                    </div>
                    <div className="mt-5 overflow-hidden rounded-[20px] lg:hidden">{maps[i]}</div>
                    <TextLink href={b.mapsHref} external track={b.track} className="mt-4">
                      Buka di Google Maps
                    </TextLink>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="relative hidden overflow-hidden rounded-[24px] bg-[var(--gr-clay)] lg:block lg:min-h-[560px]">
        {maps.map((map, i) => (
          <div
            key={branches[i].key}
            inert={i !== active}
            className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-out ${i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
          >
            {map}
          </div>
        ))}
      </div>
    </div>
  );
}
