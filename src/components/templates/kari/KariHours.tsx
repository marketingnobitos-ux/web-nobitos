// Dua batang jam buka: kari & bakmi di outlet yang sama, supaya kelihatan kapan dua-duanya buka.
import { KARI_NEIGHBOR } from "@/data/brands/ayam-goreng-kari";
import type { DayHours } from "@/lib/hours";

const toHour = (t: string) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60;
const show = (t: string) => t.replace(":", ".");

export default function KariHours({ hours }: { hours: DayHours[] }) {
  const day = hours.find((h) => !h.isClosed && h.opens && h.closes);
  if (!day?.opens || !day.closes) return null;
  const rows = [
    { name: "Ayam Goreng Kari", opens: day.opens, closes: day.closes, color: "bg-[var(--kr-tebal)]" },
    { name: KARI_NEIGHBOR.name, opens: KARI_NEIGHBOR.opens, closes: KARI_NEIGHBOR.closes, color: "bg-[var(--kr-tebal)]/60" },
  ];
  const start = Math.min(...rows.map((r) => toHour(r.opens)));
  const end = Math.max(...rows.map((r) => toHour(r.closes)));
  const pct = (h: number) => `${((h - start) / (end - start)) * 100}%`;
  return (
    <ul className="space-y-5">
      {rows.map((r) => (
        <li key={r.name}>
          <p className="flex flex-wrap justify-between gap-x-4 text-[19px] font-bold">
            <span>{r.name}</span>
            <span className="tabular-nums">
              {show(r.opens)}–{show(r.closes)}
            </span>
          </p>
          <div aria-hidden className="mt-2 h-3 rounded-full bg-[var(--kr-garis)]">
            <div className={`kr-tumbuh h-full rounded-full ${r.color}`} style={{ marginLeft: pct(toHour(r.opens)), width: `${((toHour(r.closes) - toHour(r.opens)) / (end - start)) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
