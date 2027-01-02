import { Button, PageHero, Photo, TextLink, WRAP } from "@/components/templates/gerabah/shared";
import { GR_PHOTOS } from "@/data/brands/apw-gerabah";
import { gerabahText } from "@/lib/template-text";
import { trackName } from "@/lib/track";

/** Halaman Cerita: deretan tungku selebar layar, lalu tiga bab dengan foto besar berselang-seling. */
export default async function GerabahStory() {
  const { story } = await gerabahText();
  return (
    <>
      <PageHero title={story.title} lead={story.lead} />

      <Photo photo={GR_PHOTOS.deretTungku} sizes="100vw" priority className="aspect-[4/3] !rounded-none sm:aspect-[16/9] lg:aspect-auto lg:h-[min(78vh,820px)]" />

      <div className={`${WRAP} grid gap-20 py-20 md:gap-32 md:py-36`}>
        {story.chapters.map((ch, i) => (
          <section key={ch.title} aria-labelledby={`bab-${i}`} className="grid items-center gap-x-16 gap-y-7 md:grid-cols-2 xl:gap-x-24">
            <Photo photo={GR_PHOTOS[ch.photo]} sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 100vw" className={`aspect-[5/4] lg:!rounded-[28px] ${i % 2 === 1 ? "md:order-2" : ""}`} />
            <div className="gr-muncul">
              <h2 id={`bab-${i}`} className="gr-display text-[clamp(32px,3.9vw,54px)]">
                {ch.title}
              </h2>
              <p className="mt-5 max-w-[50ch] text-[17px] leading-[1.7] text-[var(--gr-soft)]">{ch.body}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="bg-[var(--gr-clay)] py-20 md:py-28">
        <div className={WRAP}>
          <ul className="grid gap-x-12 gap-y-12 md:grid-cols-3">
            {story.extras.map((x) => (
              <li key={x.title} className="gr-muncul">
                <h2 className="gr-heading text-[25px]">{x.title}</h2>
                <p className="mt-3 max-w-[44ch] text-base leading-[1.65] text-[var(--gr-soft)]">{x.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Button href="/menu" track={trackName("menu")}>
              Lihat menu
            </Button>
            <TextLink href="/cabang" track={trackName("cabang")}>
              Cari cabang
            </TextLink>
          </div>
        </div>
      </div>
    </>
  );
}
