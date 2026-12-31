import Link from "next/link";
import type { Branch, BranchHours } from "@prisma/client";
import OpenBadge from "@/components/public/OpenBadge";
import KariHours from "@/components/templates/kari/KariHours";
import KariStack from "@/components/templates/kari/KariStack";
import { Judul, Photo, nomor, rapat } from "@/components/templates/kari/shared";
import { KARI_MAIN_CATEGORIES, KARI_PHOTOS, KARI_STEP_ITEMS } from "@/data/brands/ayam-goreng-kari";
import { formatRupiah, mapsLink } from "@/lib/format";
import { summarizeWeek } from "@/lib/hours";
import { kariText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

type Category = { id: string; name: string; items: { id: string; name: string; price: number }[] };

export default async function KariHome({ categories, branch }: { categories: Category[]; branch: (Branch & { hours: BranchHours[] }) | null }) {
  const t = await kariText();
  const items = categories.flatMap((c) => c.items);
  const lauk = categories.filter((c) => KARI_MAIN_CATEGORIES.includes(c.name)).flatMap((c) => c.items);
  const hours = branch && (summarizeWeek(branch.hours) ?? branch.openHours);
  return (
    <>
      <KariStack
        hero={t.hero}
        steps={t.steps.map((s, i) => ({ ...s, item: items.find((m) => m.name === KARI_STEP_ITEMS[i]) }))}
        arc={{ place: "Jl. Kartini No.4", hours }}
      />

      {lauk.length > 0 && (
        <section aria-labelledby="lauk-judul" className="kr-blok kr-oranye py-16 md:py-28">
          <div className="kr-wrap">
            <h2 id="lauk-judul" className="kr-naik kr-judul max-w-[17ch] text-[clamp(38px,5.4vw,84px)]">
              <Judul text={t.lauk.title} />
            </h2>
            <ol className="mt-10 border-b border-[var(--kr-garis)] md:mt-16">
              {lauk.map((item, i) => (
                <li key={item.id} className="kr-naik kr-garis-atas grid grid-cols-[52px_1fr] items-baseline gap-x-3 py-5 md:grid-cols-[1fr_4fr_auto] md:gap-x-8 md:py-7">
                  <span aria-hidden className="text-[clamp(24px,3vw,44px)] leading-none tracking-tight">
                    {nomor(i)}
                  </span>
                  <span className="text-[clamp(24px,3vw,44px)] leading-tight tracking-[-0.03em]">{item.name}</span>
                  <b className="text-[clamp(24px,3vw,44px)] leading-tight tracking-[-0.03em] tabular-nums max-md:col-start-2">{formatRupiah(item.price)}</b>
                </li>
              ))}
            </ol>
            <Link href="/menu" data-track={trackName("menu")} className="kr-tombol mt-10">
              {t.lauk.cta}
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="siram-judul" className="kr-blok grid lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[680px]">
          <Photo photo={KARI_PHOTOS.kuahDekat} sizes="(min-width: 1024px) 60vw, 120vw" className="kr-zoom absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-14 sm:px-12 lg:px-[clamp(48px,6vw,110px)] lg:py-24">
          <h2 id="siram-judul" className="kr-naik kr-judul text-[clamp(38px,5vw,76px)]">
            <Judul text={t.siram.title} />
          </h2>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed">{t.siram.body}</p>
          <p className="mt-5 max-w-[44ch] text-lg leading-relaxed">{t.siram.tip}</p>
          <Link href="/cerita" data-track={trackName("cerita")} className="kr-tautan mt-8 w-fit text-lg decoration-[var(--kr-oranye)]">
            Baca ceritanya
          </Link>
        </div>
      </section>

      {branch && (
        <section aria-labelledby="lokasi-judul" className="kr-blok kr-oranye py-16 md:py-28">
          <div className="kr-wrap grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-20">
            <div>
              <h2 id="lokasi-judul" className="kr-naik kr-judul max-w-[17ch] text-[clamp(38px,5vw,76px)]">
                <Judul text={t.lokasi.title} />
              </h2>
              <p className="mt-6 max-w-[42ch] text-2xl leading-snug">{t.lokasi.body}</p>
              <div className="mt-10 max-w-[600px]">
                <KariHours hours={branch.hours} />
              </div>
              <p className="mt-8 max-w-[44ch] text-[19px] font-bold leading-snug">
                {rapat(branch.address)}
                <br />
                {hours}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href={mapsLink(branch)} target="_blank" rel="noopener noreferrer" data-track={trackName("maps", branchKey(branch.name))} className="kr-tombol">
                  {t.lokasi.cta}
                </a>
                <OpenBadge hours={branch.hours} className="text-[19px] font-bold" />
              </div>
            </div>
            <div className="aspect-[4/5] overflow-hidden rounded-[clamp(20px,2.4vw,32px)] max-lg:aspect-[4/3]">
              <Photo photo={KARI_PHOTOS.kariNasi} sizes="(min-width: 1024px) 50vw, 110vw" className="kr-zoom h-full w-full object-cover object-[50%_25%]" />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
