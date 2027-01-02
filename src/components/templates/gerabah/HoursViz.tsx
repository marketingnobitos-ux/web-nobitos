"use client";
// Strip 7 hari dari tabel BranchHours: hari libur dicoret, hari ini (WIB) oranye.
import { useEffect, useState } from "react";
import type { DayHours } from "@/lib/hours";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const DAYS_LONG = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/** Hari ISO (1 = Senin) sekarang dalam WIB. */
function wibDay(now: Date): number {
  const wib = new Date(now.getTime() + 7 * 3600_000);
  return ((wib.getUTCDay() + 6) % 7) + 1;
}

const show = (t: string) => t.replace(":", ".");

export default function WeekStrip({ hours, className = "" }: { hours: DayHours[]; className?: string }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(wibDay(new Date())), []);

  return (
    <ul aria-label="Jam buka per hari (WIB)" className={`flex max-w-[23rem] justify-between gap-1 text-[14px] font-medium ${className}`}>
      {DAYS.map((label, i) => {
        const d = hours.find((h) => h.dayOfWeek === i + 1);
        const closed = !d || d.isClosed || !d.opens || !d.closes;
        const isToday = today === i + 1;
        return (
          <li
            key={label}
            className={`${isToday ? "text-[var(--gr-bara)]" : closed ? "text-[var(--gr-dim)]" : "text-white"} ${closed ? "line-through decoration-1" : ""}`}
          >
            <span aria-hidden>{label}</span>
            <span className="sr-only">
              {DAYS_LONG[i]}: {closed ? "libur" : `${show(d.opens!)} sampai ${show(d.closes!)}`}
              {isToday ? " (hari ini)" : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
