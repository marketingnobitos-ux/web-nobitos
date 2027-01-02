import type { Brand } from "@prisma/client";
import GerabahBranchPicker from "@/components/templates/gerabah/GerabahBranchPicker";
import GerabahHero from "@/components/templates/gerabah/GerabahHero";
import GerabahMap from "@/components/templates/gerabah/GerabahMap";
import { H2, Photo, TextLink, WRAP, formatHarga, formatPortion, hoursSummary } from "@/components/templates/gerabah/shared";
import { GR_PHOTOS } from "@/data/brands/apw-gerabah";
import { mapsLink } from "@/lib/format";
import { isCompleteWeek, type DayHours } from "@/lib/hours";
import { gerabahText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

type Featured = { id: string; name: string; price: number; portion: string | null; imageUrl: string | null };
type Category = { id: string; name: string; items: { id: string; name: string; price: number; portion: string | null }[] };
type Branch = { name: string; address: string; mapsUrl: string | null; lat: number | null; lng: number | null; hours: DayHours[] };

/** Beranda: piring, tiga langkah di tungku, menu utama, suasana, lalu pilihan cabang. Tiap info muncul sekali saja. */
export default async function GerabahHome({ featured, categories, branches }: { brand: Brand; featured: Featured[]; categories: Category[]; branches: Branch[] }) {
  const GR = await gerabahText();
  const cheapest = [...featured].sort((a, b) => a.price - b.price)[0] ?? null;

  return (
    <>
      <GerabahHero title={GR.home.hero.title} body={GR.home.hero.body} photo={GR_PHOTOS.heroPiring} startPrice={cheapest} branchNames={branches.map((b) => b.name)} />
      <Proses />
      {categories.length > 0 && <MenuUtama categories={categories} />}
      <Suasana />
      {branches.length > 0 && <Lokasi branches={branches} />}
    </>
  );
}

/** Tiga foto sejajar tanpa bingkai. Di HP digeser menyamping. */
async function Proses() {
  const { proses } = (await gerabahText()).home;
  return (
    <section aria-labelledby="proses-title" className="py-24 md:py-36">
      <div className={`${WRAP} gr-muncul grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.25fr_1fr]`}>
        <h2 id="proses-title" className={H2}>
          {proses.title.join(" ")}
        </h2>
        <p className="max-w-[48ch] text-[17px] leading-[1.65] text-[var(--gr-soft)] lg:pb-2">{proses.lead}</p>
      </div>

      <ol className="gr-scroll mx-auto mt-10 flex max-w-[1280px] snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:scroll-px-8 sm:px-8 md:mt-16 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible lg:px-12">
        {proses.steps.map((step) => (
          <li key={step.title} className="gr-muncul w-[78vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
            <Photo photo={GR_PHOTOS[step.photo]} sizes="(min-width: 1280px) 380px, (min-width: 768px) 31vw, 78vw" className="aspect-[4/5]" />
            <h3 className="gr-heading mt-6 text-[21px] md:text-[23px]">{step.title}</h3>
            <p className="mt-2.5 max-w-[38ch] text-base leading-[1.6] text-[var(--gr-soft)]">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Menu utama ditulis besar di samping foto ayam dari dekat. Tambahan & minuman cukup satu kalimat ke halaman Menu. */
async function MenuUtama({ categories }: { categories: Category[] }) {
  const { menu } = (await gerabahText()).home;
  const [main, ...rest] = categories;
  const others = rest.flatMap((c) => c.items);
  return (
    <section aria-labelledby="menu-title" className="bg-[var(--gr-clay)] lg:grid lg:grid-cols-2">
      <Photo photo={GR_PHOTOS.ayamDekat} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[5/5] !rounded-none sm:aspect-[16/11] lg:aspect-auto lg:h-full lg:min-h-[760px] lg:max-h-[1000px]" />

      <div className="flex flex-col justify-center px-5 py-16 sm:px-8 md:py-24 lg:max-w-[700px] lg:px-16 xl:px-20">
        <h2 id="menu-title" className={`${H2} gr-muncul`}>
          {menu.title}
        </h2>
        <ul className="mt-8 md:mt-12">
          {main.items.map((item) => (
            <li key={item.id} className="gr-muncul flex items-baseline justify-between gap-6 border-b border-[var(--gr-line)] py-5 last:border-0">
              <div>
                <h3 className="gr-heading text-[clamp(20px,1.9vw,27px)]">{item.name}</h3>
                {item.portion && <p className="mt-1 text-[15px] text-[var(--gr-dim)]">{formatPortion(item.portion)}</p>}
              </div>
              <p className="gr-heading shrink-0 text-[clamp(20px,1.9vw,27px)] tabular-nums text-[var(--gr-bara)]">{formatHarga(item.price)}</p>
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <p className="mt-6 text-base leading-[1.6] text-[var(--gr-soft)]">
            {rest.map((c) => c.name).join(" dan ")} mulai Rp&nbsp;{formatHarga(Math.min(...others.map((i) => i.price)))}.
          </p>
        )}
        <TextLink href="/menu" track={trackName("menu")} className="mt-4 self-start">
          {menu.cta}
        </TextLink>
      </div>
    </section>
  );
}

async function Suasana() {
  const { suasana } = (await gerabahText()).home;
  return (
    <section aria-labelledby="suasana-title" className={`${WRAP} pt-24 md:pt-36`}>
      <Photo photo={GR_PHOTOS.suasanaMalam} sizes="(min-width: 1280px) 1184px, 100vw" className="aspect-[4/3] sm:aspect-[2/1] lg:!rounded-[28px] [&>img]:object-left-bottom" />
      <div className="gr-muncul mt-9 grid items-start gap-x-16 gap-y-4 md:mt-12 lg:grid-cols-[1.25fr_1fr]">
        <h2 id="suasana-title" className={H2}>
          {suasana.title}
        </h2>
        <p className="max-w-[48ch] text-[17px] leading-[1.65] text-[var(--gr-soft)] lg:pt-3">{suasana.body}</p>
      </div>
    </section>
  );
}

async function Lokasi({ branches }: { branches: Branch[] }) {
  const GR = await gerabahText();
  return (
    <section aria-labelledby="lokasi-title" className={`${WRAP} py-24 md:py-36`}>
      <div className="gr-muncul flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 id="lokasi-title" className={H2}>
          {branches.length > 1 ? GR.home.lokasi.title : branches[0].name}
        </h2>
        <TextLink href="/cabang" track={trackName("cabang")}>
          {GR.home.lokasi.more}
        </TextLink>
      </div>
      <div className="mt-9 md:mt-14">
        <GerabahBranchPicker
          branches={branches.map((b) => ({
            key: branchKey(b.name),
            name: b.name,
            address: b.address,
            landmark: GR.branchInfo[b.name]?.landmark ?? null,
            summary: hoursSummary(b.hours),
            hours: isCompleteWeek(b.hours) ? b.hours : null,
            mapsHref: mapsLink(b),
            track: trackName("maps", branchKey(b.name)),
          }))}
          maps={branches.map((b) => (
            <GerabahMap key={b.name} branch={b} className="aspect-[4/3] w-full lg:aspect-auto lg:h-full" />
          ))}
        />
      </div>
    </section>
  );
}
