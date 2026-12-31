"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

type Preset = { label: string; from: string; to: string; active: boolean };

/**
 * Filter tanggal Ringkasan: satu tombol berisi rentang yang aktif. Pilihannya terbuka sebagai lembar bawah (HP)
 * atau popover di bawah tombol (≥ 640px). Pilihan cepat langsung diterapkan; tanggal bebas lewat tombol Terapkan.
 */
export default function DateFilter({ label, presets, from, to, today, brandId }: { label: string; presets: Preset[]; from: string; to: string; today: string; brandId?: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [start, setStart] = useState(from);
  const [end, setEnd] = useState(to);
  const [pending, startTransition] = useTransition();

  function open() {
    setStart(from);
    setEnd(to);
    dialog.current?.showModal();
  }

  function apply(a: string, b: string) {
    // Safari iPhone tidak selalu menahan tanggal di luar min/max, jadi urutan yang terbalik dibetulkan di sini.
    const [first, last] = a <= b ? [a, b] : [b, a];
    dialog.current?.close();
    startTransition(() => router.push(`/admin?${new URLSearchParams({ from: first, to: last, ...(brandId ? { brand: brandId } : {}) })}`));
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Rentang tanggal: ${label}`}
        aria-busy={pending}
        className={`adm-chip adm-sheet-anchor !h-11 !gap-1.5 !px-3.5 !text-sm sm:!px-4 transition-opacity ${pending ? "opacity-60" : ""}`}
      >
        {label}
        <Chevron />
      </button>

      {/* Ketukan di luar isi lembar mengenai <dialog> itu sendiri (backdrop). */}
      <dialog ref={dialog} aria-labelledby="date-filter-title" className="adm-sheet adm-light" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        <div className="flex flex-col gap-4 p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between">
            <h2 id="date-filter-title" className="text-[17px] font-bold">
              Rentang tanggal
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup" className="-my-1 -mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-black/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <ul className="flex flex-col gap-1">
            {presets.map((p) => (
              <li key={p.label}>
                <button
                  type="button"
                  onClick={() => apply(p.from, p.to)}
                  aria-current={p.active ? "true" : undefined}
                  className={`flex min-h-12 w-full items-center justify-between rounded-2xl px-4 text-left text-[15px] ${p.active ? "bg-white font-bold" : "font-semibold hover:bg-black/5"}`}
                >
                  {p.label}
                  {p.active && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply(start, end);
            }}
            className="flex flex-col gap-3 border-t border-[#d8dcc9] pt-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <label className="block min-w-0 text-sm font-semibold">
                Dari
                <input type="date" required value={start} max={today} onChange={(e) => setStart(e.target.value)} className="adm-input adm-date mt-1" />
              </label>
              <label className="block min-w-0 text-sm font-semibold">
                Sampai
                <input type="date" required value={end} max={today} onChange={(e) => setEnd(e.target.value)} className="adm-input adm-date mt-1" />
              </label>
            </div>
            <button type="submit" className="adm-btn-dark w-full">
              Terapkan
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
