// Bagian kecil yang dipakai bersama oleh halaman template Anglo.
import OpenBadge from "@/components/public/OpenBadge";
import { NAV_ITEMS } from "@/components/public/nav";
import { BAKMI_PAK_JOKO, type AngloBranch } from "@/data/brands/bakmi-pak-joko";
import { whatsappUrl } from "@/lib/format";
import { waMessage } from "@/lib/site";
import { trackName } from "@/lib/track";

/** Navigasi Anglo (brief 6.3): MENU · CERITA · CABANG. Beranda lewat nama brand. */
export const ANGLO_NAV = NAV_ITEMS.filter((item) => ["/menu", "/cerita", "/cabang"].includes(item.href));

/** Lebar konten & gutter (16px di HP). */
export const WRAP = "mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-10";

const harga = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 21000 -> "21.000" (gaya kertas menu cetak, tanpa "Rp"). */
export function formatHarga(value: number): string {
  return harga.format(value);
}

/** "Aroma *smoky*-nya" -> "Aroma <em>smoky</em>-nya". */
export function Emph({ text }: { text: string }) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : part,
  );
}

/**
 * Label stiker yang tidak patah di tengah frasa: teks dipecah setelah koma/titik dua jadi beberapa label
 * ("Rasa Asli Temanggung, Hadir di Kota Udang" -> "RASA ASLI TEMANGGUNG" + "HADIR DI KOTA UDANG").
 */
export function StickerLabels({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/(?<=[,:])\s+/).map((p) => p.replace(/,$/, ""));
  return (
    <span className={`flex flex-wrap gap-x-2 gap-y-2.5 ${className}`}>
      {parts.map((part, i) => (
        <span key={part} data-stick className={`ag-sticker ${i % 2 ? "rotate-1" : "-rotate-2"}`}>
          {part}
        </span>
      ))}
    </span>
  );
}

/** Asap tipis naik dari anglo (CSS, mati saat reduced-motion; di HP cukup dua gumpal). */
export function Smoke() {
  return (
    <span aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="ag-smoke" style={{ "--i": i, "--drift": `${i % 2 ? -12 : 12}px` } as React.CSSProperties} />
      ))}
    </span>
  );
}

/** Petunjuk carousel, hanya di HP (mulai md kartu tampil berjajar). */
export function SwipeHint({ className = "" }: { className?: string }) {
  return (
    <p aria-hidden className={`text-center font-mono text-xs font-bold uppercase tracking-wider md:hidden ${className}`}>
      {BAKMI_PAK_JOKO.ui.swipeHint}
    </p>
  );
}

/** Kartu lokasi cabang: alamat, jam, "Petunjuk arah" (Google Maps) & WhatsApp. */
export function LocationCard({
  branch,
  brandName,
  className = "",
  heading = "h3",
}: {
  branch: AngloBranch;
  /** Untuk pesan awal WhatsApp. */
  brandName: string;
  className?: string;
  /** h2 di halaman Cabang (judul utama tiap kartu), h3 di footer. */
  heading?: "h2" | "h3";
}) {
  const Heading = heading;
  const { ui, neighbor } = BAKMI_PAK_JOKO;
  return (
    <div data-stick className={`ag-paper ag-tape relative flex flex-col p-6 pt-8 text-ink ${className}`}>
      <Heading className="ag-marker text-[2.6rem]">{branch.name}</Heading>
      <p className="mt-3 leading-relaxed">{branch.address}</p>
      {branch.hours && <p className="mt-3 font-mono text-sm font-bold uppercase">{branch.hours}</p>}
      {branch.openingHours && <OpenBadge hours={branch.openingHours} className="mt-2 font-mono text-sm uppercase" />}
      <div className="mt-6 flex flex-wrap gap-3">
        {branch.mapsUrl && (
          <a
            href={branch.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-track={trackName("maps", branch.slug)}
            className="ag-pill bg-accent text-ink"
          >
            {ui.directions}
          </a>
        )}
        {branch.whatsapp && (
          <a
            href={whatsappUrl(branch.whatsapp, waMessage(brandName, branch.name))}
            target="_blank"
            rel="noopener noreferrer"
            data-track={trackName("wa", branch.slug)}
            className="ag-pill bg-white text-ink hover:bg-ink hover:text-sheet"
          >
            {ui.whatsapp} {branch.whatsapp}
          </a>
        )}
      </div>
      {branch.slug === neighbor.branchSlug && (
        <p className="mt-6 border-t-2 border-dashed border-ink/25 pt-4 leading-relaxed">
          {neighbor.intro}{" "}
          <a href={neighbor.url} className="font-bold underline decoration-2 underline-offset-4 hover:decoration-accent">
            {neighbor.name}
          </a>
          , {neighbor.note}
        </p>
      )}
    </div>
  );
}
