"use client";
// Status "buka / tutup" beberapa cabang sekaligus (jam cabang APW berbeda-beda).
// Sama seperti OpenBadge: dihitung di browser (WIB), diperbarui tiap menit, status tidak pernah ditebak saat render server.
import { useEffect, useState } from "react";
import { openStatus, type DayHours } from "@/lib/hours";

export type BranchHoursInfo = { name: string; hours: DayHours[] };

type Props = {
  branches: BranchHoursInfo[];
  /** count = satu kalimat ringkas (header); stack = satu baris per cabang dengan keterangan jam berikutnya. */
  variant?: "count" | "stack";
  className?: string;
};

const Dot = ({ open }: { open: boolean }) => (
  <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${open ? "bg-emerald-400" : "bg-current opacity-35"}`} />
);

export default function BranchStatus({ branches, variant = "count", className = "" }: Props) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const rows = now
    ? branches.flatMap((b) => {
        const status = openStatus(b.hours, now);
        return status ? [{ name: b.name, ...status }] : [];
      })
    : [];

  if (variant === "count") {
    const open = rows.filter((r) => r.open).length;
    // Sebelum jam terbaca, tampilkan jumlah cabang saja supaya lebar header tidak melompat.
    return (
      <span className={`flex items-center gap-2 ${className}`}>
        {rows.length > 0 && <Dot open={open > 0} />}
        {rows.length === 0 ? `${branches.length} cabang` : open > 0 ? `${open} cabang buka` : "Sedang tutup"}
      </span>
    );
  }

  if (rows.length === 0) return null;
  return (
    <ul className={`space-y-2 ${className}`}>
      {rows.map((r) => (
        <li key={r.name} className="flex items-center gap-2.5">
          <Dot open={r.open} />
          <span>
            <span className="font-semibold text-white">{r.name}</span> {r.open ? "buka" : "tutup"}
            {r.detail && `, ${r.detail}`}
          </span>
        </li>
      ))}
    </ul>
  );
}
