import Link from "next/link";
import { Judul, Photo, nomor } from "@/components/templates/kari/shared";
import { KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { kariText } from "@/lib/template-text";
import { trackName } from "@/lib/track";

export default async function KariStory() {
  const { story } = await kariText();
  return (
    <>
      <section className="kr-blok kr-oranye overflow-hidden">
        <div className="kr-wrap relative py-16 md:py-28">
          <h1 className="kr-judul max-w-[13ch] text-[clamp(42px,6vw,92px)] max-md:pb-[52vw] md:max-w-[56%]">
            <Judul text={story.title} />
          </h1>
          <Photo photo={KARI_PHOTOS.piring} sizes="(min-width: 768px) 44vw, 80vw" priority className="absolute -right-[4vw] top-1/2 h-auto w-[44vw] max-w-[640px] -translate-y-[42%] max-md:-right-[14vw] max-md:bottom-[-24vw] max-md:top-auto max-md:w-[84vw] max-md:translate-y-0" />
        </div>
      </section>

      <div className="kr-wrap grid gap-10 pt-14 md:pt-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
        <Photo photo={KARI_PHOTOS.nampan} sizes="(min-width: 1024px) 40vw, 96vw" className="aspect-[4/5] w-full rounded-[clamp(28px,3.4vw,48px)] object-cover object-bottom" />
        <div>
          <div className="max-w-[56ch] space-y-5 text-xl leading-relaxed">
            {story.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-12 max-w-[60ch]">
            {story.chapters.map((c, i) => (
              <div key={c.title} className="kr-garis-atas grid grid-cols-[64px_1fr] py-7 md:grid-cols-[110px_1fr]">
                <dt className="contents">
                  <span aria-hidden className="text-[clamp(28px,3vw,40px)] leading-none tracking-[-0.04em] text-[var(--kr-oranye)]">
                    {nomor(i)}
                  </span>
                  <span className="kr-judul text-[clamp(28px,3vw,40px)]">
                    <Judul text={c.title} />
                  </span>
                </dt>
                <dd className="col-start-2 mt-3 text-lg leading-relaxed">{c.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/menu" data-track={trackName("menu")} className="kr-tombol">
              Lihat menu
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
