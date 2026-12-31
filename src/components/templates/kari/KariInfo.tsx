// Baris info tiga kolom di bawah daftar menu, seperti di feed: lokasi, jam buka, pembayaran.
import type { Branch, BranchHours } from "@prisma/client";
import { mapsLink } from "@/lib/format";
import { summarizeWeek } from "@/lib/hours";
import { branchKey, trackName } from "@/lib/track";

export default function KariInfo({ branch, landmark, payment, order }: { branch: Branch & { hours: BranchHours[] }; landmark: string; payment: string; order: string }) {
  const [hours, closed] = (summarizeWeek(branch.hours) ?? branch.openHours ?? "").split(", ");
  return (
    <dl className="kr-garis-atas grid gap-8 pt-7 sm:grid-cols-3">
      <div>
        <dt className="kr-label">Lokasi</dt>
        <dd className="mt-2 text-lg leading-snug">
          <a href={mapsLink(branch)} target="_blank" rel="noopener noreferrer" data-track={trackName("maps", branchKey(branch.name))} className="kr-tautan">
            {branch.address.split(/ \(|,/)[0]}
          </a>
          <span className="mt-1 block text-base">{landmark}</span>
        </dd>
      </div>
      <div>
        <dt className="kr-label">Jam buka</dt>
        <dd className="mt-2 text-lg leading-snug">
          <span className="font-bold">{hours}</span>
          {closed && <span className="mt-1 block text-base">{closed}</span>}
        </dd>
      </div>
      <div>
        <dt className="kr-label">Pembayaran</dt>
        <dd className="mt-2 text-lg leading-snug">
          <span className="font-bold">{payment}</span>
          <span className="mt-1 block text-base">{order}</span>
        </dd>
      </div>
    </dl>
  );
}
