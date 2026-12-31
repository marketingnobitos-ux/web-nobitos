// Batang pengunjung per jam WIB (0–23) di kartu hitam. Jam tersibuk diberi warna terang dan angka.
const LABELS = new Set([0, 6, 12, 18, 23]);
const hour = (h: number) => String(h).padStart(2, "0");

export default function HoursChart({ hours }: { hours: number[] }) {
  const max = Math.max(...hours);
  if (max === 0) return <p className="text-sm text-[#a9aca3]">Belum ada pengunjung dalam rentang ini.</p>;
  const peak = hours.indexOf(max);
  return (
    <div className="rounded-3xl bg-[#232323] px-3 pb-3 pt-4 sm:px-4">
      <ul className="flex h-40 items-end gap-[2px] sm:h-48 sm:gap-1" aria-label="Pengunjung per jam">
        {hours.map((v, h) => (
          <li key={h} title={`Pukul ${hour(h)}.00–${hour((h + 1) % 24)}.00: ${v} pengunjung`} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className="sr-only">
              Pukul {hour(h)}.00: {v} pengunjung
            </span>
            <span aria-hidden className={`mb-1 text-[11px] font-semibold tabular-nums ${h === peak ? "text-[#f4f3ea]" : "text-[#c9ccc2] opacity-0 group-hover:opacity-100"}`}>
              {v}
            </span>
            <span
              aria-hidden
              className={`w-full rounded-t-[4px] ${h === peak ? "bg-[#a6d27a]" : "bg-[#5e7a50] group-hover:bg-[#a6d27a]"}`}
              style={{ height: `${(v / max) * 82}%`, minHeight: v ? 3 : 0 }}
            />
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-2 flex gap-[2px] border-t border-[#3a3a3a] pt-1.5 text-[11px] text-[#a9aca3] sm:gap-1">
        {hours.map((_, h) => (
          <span key={h} className="flex min-w-0 flex-1 justify-center">
            {LABELS.has(h) ? hour(h) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
