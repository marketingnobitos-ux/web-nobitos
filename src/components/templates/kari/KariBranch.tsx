import type { Branch, BranchHours } from "@prisma/client";
import OpenBadge from "@/components/public/OpenBadge";
import KariHours from "@/components/templates/kari/KariHours";
import { Judul, Photo, rapat } from "@/components/templates/kari/shared";
import { KARI_NEIGHBOR, KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { mapsLink, whatsappUrl } from "@/lib/format";
import { DAY_LABEL, isCompleteWeek } from "@/lib/hours";
import { socialHandle, waMessage } from "@/lib/site";
import { kariText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

/** Halaman Lokasi: satu blok per outlet (sekarang hanya Kartini). WhatsApp tampil otomatis begitu nomornya diisi di Admin. */
export default async function KariBranch({ branches, instagramUrl }: { branches: (Branch & { hours: BranchHours[] })[]; instagramUrl: string | null }) {
  const t = await kariText();
  return (
    <>
      <section className="kr-blok kr-oranye">
        <div className="kr-wrap py-14 md:py-24">
          <h1 className="kr-judul max-w-[17ch] text-[clamp(42px,6.4vw,96px)]">
            <Judul text={t.cabang.title} />
          </h1>
        </div>
      </section>

      {branches.map((b) => {
        const key = branchKey(b.name);
        const week = isCompleteWeek(b.hours) ? [...b.hours].sort((x, y) => x.dayOfWeek - y.dayOfWeek) : [];
        return (
          <section key={b.id} id={key} aria-label={`Outlet ${b.name}`} className="kr-wrap grid scroll-mt-[var(--kr-kepala)] gap-10 pt-14 md:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] lg:gap-20">
            <div>
              <OpenBadge hours={b.hours} className="text-lg" />
              <p className="mt-4 max-w-[36ch] text-2xl font-bold leading-snug">{rapat(b.address)}</p>
              <p className="mt-3 text-lg">
                {t.cabang.landmark}. {t.cabang.order}.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={mapsLink(b)} target="_blank" rel="noopener noreferrer" data-track={trackName("maps", key)} className="kr-tombol">
                  {t.lokasi.cta}
                </a>
                {b.whatsapp && (
                  <a href={whatsappUrl(b.whatsapp, waMessage("Ayam Goreng Kari Pak Joko", b.name))} target="_blank" rel="noopener noreferrer" data-track={trackName("wa", key)} className="kr-tombol">
                    WhatsApp
                  </a>
                )}
              </div>

              {week.length > 0 && (
                <table className="mt-12 w-full max-w-[560px] text-lg">
                  <caption className="pb-3 font-bold tracking-[-0.03em] text-left text-[28px]">Jam buka</caption>
                  <tbody>
                    {week.map((h) => (
                      <tr key={h.dayOfWeek} className="border-b border-[var(--kr-garis)]">
                        <th scope="row" className="py-3 text-left font-normal">
                          {DAY_LABEL[h.dayOfWeek - 1]}
                        </th>
                        <td className="py-3 text-right tabular-nums">{h.isClosed ? "Libur" : `${h.opens}–${h.closes}`.replaceAll(":", ".")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="mt-6 text-lg">
                <span className="font-bold">Bayar:</span> {t.cabang.payment}
              </p>
              {instagramUrl && (
                <p className="mt-2 text-lg">
                  <span className="font-bold">Instagram:</span>{" "}
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className="kr-tautan">
                    {socialHandle(instagramUrl)}
                  </a>
                </p>
              )}
            </div>

            <div>
              <Photo photo={KARI_PHOTOS.kariNasi} sizes="(min-width: 1024px) 42vw, 96vw" className="aspect-square w-full rounded-[clamp(28px,3.4vw,48px)] object-cover" />
              <h2 className="kr-judul mt-10 text-[clamp(26px,2.8vw,36px)]">
                <Judul text="kari dan bakmi, *satu meja*" />
              </h2>
              <div className="mt-5">
                <KariHours hours={b.hours} />
              </div>
              <a href={KARI_NEIGHBOR.url} className="kr-tautan mt-6 inline-block">
                Lihat web {KARI_NEIGHBOR.name}
              </a>
            </div>
          </section>
        );
      })}
    </>
  );
}
