// Peta cabang Ayam Panggang Wicaksono dari data OpenStreetMap dengan tone "Bara & Asap" (dibuat scripts/peta-apw.ts).
// Diklik langsung membuka lokasi cabang di Google Maps.
import { APW_MAPS, apwMapPoint } from "@/data/brands/apw-peta";
import { mapsLink } from "@/lib/format";
import { branchKey, trackName } from "@/lib/track";

type BranchMapTarget = {
  name: string;
  address: string;
  mapsUrl: string | null;
  lat: number | null;
  lng: number | null;
};

/** `className` menentukan ukuran & sudut bingkai peta. */
export default function GerabahMap({ branch, className = "" }: { branch: BranchMapTarget; className?: string }) {
  const cfg = APW_MAPS[branch.name];
  const lat = branch.lat ?? cfg?.lat ?? null;
  const lng = branch.lng ?? cfg?.lng ?? null;

  // Fallback iframe OpenStreetMap standar jika ada cabang baru yang belum punya SVG statis.
  if (!cfg || lat == null || lng == null) {
    const fLat = lat ?? -6.731826;
    const fLng = lng ?? 108.55016;
    const d = 0.004;
    const bbox = `${fLng - d},${fLat - d},${fLng + d},${fLat + d}`;
    const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${fLat},${fLng}`;
    return (
      <div className={`relative overflow-hidden bg-[var(--gr-char)] ${className}`}>
        <iframe
          src={osmUrl}
          title={`Peta OpenStreetMap cabang ${branch.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0 brightness-[0.82] contrast-[1.08] grayscale-[0.45] invert-[0.92] hue-rotate-180"
        />
      </div>
    );
  }

  const [x, y] = apwMapPoint(cfg, lat, lng);
  const clampedX = Math.max(120, Math.min(880, x));
  const clampedY = Math.max(160, Math.min(880, y));

  return (
    <div className={`relative overflow-hidden bg-[#150f0d] ${className}`}>
      <a
        href={mapsLink(branch)}
        target="_blank"
        rel="noopener noreferrer"
        data-track={trackName("maps", branchKey(branch.name))}
        aria-label={`Peta OpenStreetMap cabang ${branch.name}. Buka di Google Maps`}
        className="gr-peta group absolute inset-0 block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cfg.src}
          alt={`Peta OpenStreetMap sekitar cabang ${branch.name}`}
          width={1000}
          height={1000}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <svg aria-hidden viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          {cfg.labels.map((l) => {
            const [lx, ly] = apwMapPoint(cfg, l.lat, l.lng);
            return (
              <text
                key={l.text.join(" ")}
                transform={`translate(${lx.toFixed(0)} ${ly.toFixed(0)}) rotate(${l.angle ?? 0})`}
                className={l.road ? "gr-peta-jalan" : "gr-peta-tempat"}
              >
                {l.text.map((line, i) => (
                  <tspan key={line} x="0" dy={i ? "1.15em" : 0}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}
          <g transform={`translate(${clampedX.toFixed(0)} ${clampedY.toFixed(0)})`}>
            <circle r="38" className="gr-peta-denyut" />
            <g className="gr-peta-pin">
              <path d="M0 0C-12-26-44-50-44-88a44 44 0 0 1 88 0C44-50 12-26 0 0Z" />
              <circle cy="-88" r="16" />
            </g>
          </g>
        </svg>
      </a>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-0 right-0 rounded-tl-xl bg-[rgb(18_12_10/0.86)] px-3 py-1.5 text-[12px] leading-none text-white/80 backdrop-blur-sm hover:text-[var(--gr-bara)]"
      >
        © OpenStreetMap
      </a>
    </div>
  );
}
