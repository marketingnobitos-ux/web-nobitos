// Peta outlet dari data OpenStreetMap dengan warna brand (gambar dibuat scripts/peta-kari.ts). Diklik = buka Google Maps.
import type { Branch } from "@prisma/client";
import { Photo } from "@/components/templates/kari/shared";
import { KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { KARI_MAP, KARI_MAP_LABELS, kariMapPoint } from "@/data/brands/ayam-goreng-kari-peta";
import { mapsLink } from "@/lib/format";
import { branchKey, trackName } from "@/lib/track";

/** `className` menentukan ukuran & sudut. Outlet tanpa titik di dalam bingkai peta memakai foto makanan. */
export default function KariMap({ branch, className = "" }: { branch: Branch; className?: string }) {
  const [x, y] = branch.lat != null && branch.lng != null ? kariMapPoint(branch.lat, branch.lng) : [-1, -1];
  if (x < 150 || x > 850 || y < 150 || y > 850) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <Photo photo={KARI_PHOTOS.kariNasi} sizes="(min-width: 1024px) 50vw, 110vw" className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <a
        href={mapsLink(branch)}
        target="_blank"
        rel="noopener noreferrer"
        data-track={trackName("maps", branchKey(branch.name))}
        aria-label={`Peta outlet ${branch.name}, di belakang Masjid At-Taqwa dekat Alun-Alun Kejaksan. Buka di Google Maps`}
        className="kr-peta absolute inset-0 block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={KARI_MAP.src} alt="" width={1000} height={1000} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        {/* viewBox & slice sama dengan object-cover di atas, jadi pin selalu tepat di titiknya. */}
        <svg aria-hidden viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          {KARI_MAP_LABELS.map((l) => {
            const [lx, ly] = kariMapPoint(l.lat, l.lng);
            return (
              <text key={l.text.join(" ")} transform={`translate(${lx.toFixed(0)} ${ly.toFixed(0)}) rotate(${l.angle ?? 0})`} className={l.road ? "kr-peta-jalan" : "kr-peta-tempat"}>
                {l.text.map((line, i) => (
                  <tspan key={line} x="0" dy={i ? "1.1em" : 0}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}
          <g transform={`translate(${x.toFixed(0)} ${y.toFixed(0)})`}>
            <circle r="34" className="kr-peta-denyut" />
            <g className="kr-peta-pin">
              <path d="M0 0C-12-26-46-52-46-92a46 46 0 0 1 92 0C46-52 12-26 0 0Z" />
              <circle cy="-92" r="17" />
            </g>
          </g>
        </svg>
      </a>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-0 right-0 rounded-tl-xl bg-[var(--kr-krem)] py-1.5 pl-3 pr-5 text-[12px] leading-none text-[var(--kr-cokelat)]"
      >
        © OpenStreetMap
      </a>
    </div>
  );
}
