import { Button, TextLink, WRAP, formatHarga, formatPortion } from "@/components/templates/gerabah/shared";
import type { GerabahPhoto } from "@/data/brands/apw-gerabah";
import { imageSrcSet } from "@/lib/image";
import { trackName } from "@/lib/track";

type Props = {
  title: string[];
  body: string;
  photo: GerabahPhoto;
  startPrice: { price: number; name: string; portion: string | null } | null;
  branchNames: string[];
};

const SMOKE = "/brands/apw/asap-tipis.webp";

/**
 * Hero Beranda: satu kalimat, satu piring. Piring naik pelan saat dibuka, lalu berputar sedikit mengikuti gulir.
 * Harga awal & cabang mengapit piring di layar lebar, dan pindah ke bawahnya di HP.
 */
export default function GerabahHero({ title, body, photo, startPrice, branchNames }: Props) {
  return (
    <section aria-labelledby="hero-title" className="gr-hero -mt-[68px] pt-[68px] md:-mt-20 md:pt-20">
      <div className={`${WRAP} relative z-10 pt-10 text-center md:pt-[clamp(28px,6vh,72px)]`}>
        <h1 id="hero-title" className="gr-display text-[clamp(46px,7.5vw,112px)]">
          {title.map((line, i) => (
            <span key={line} className={`gr-baris ${i === title.length - 1 && i > 0 ? "text-[var(--gr-bara)]" : ""}`}>
              <span>{line} </span>
            </span>
          ))}
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--gr-soft)] md:mt-6 md:text-[19px]">{body}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <Button href="/menu" track={trackName("menu")}>
            Lihat menu
          </Button>
          <TextLink href="/cabang" track={trackName("cabang")}>
            Cari cabang
          </TextLink>
        </div>
      </div>

      <div className={`${WRAP} relative grid grid-cols-2 items-start gap-x-6 pb-10 xl:grid-cols-[1fr_minmax(0,820px)_1fr] xl:items-center xl:pb-6`}>
        <div className="gr-piring-masuk relative order-first col-span-2 -mx-12 mt-8 sm:mx-auto sm:max-w-[680px] xl:order-none xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:-mx-6 xl:mt-6 xl:max-w-none">
          <div className="gr-piring">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              srcSet={imageSrcSet(photo.src)}
              sizes="(min-width: 1280px) 860px, (min-width: 640px) 680px, 118vw"
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              fetchPriority="high"
              className="h-auto w-full"
            />
          </div>
          {[0, 1].map((i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={SMOKE} alt="" width={520} height={760} decoding="async" className="gr-asap" />
          ))}
        </div>

        {startPrice && (
          <div className="mt-8 xl:col-start-1 xl:row-start-1 xl:mt-0">
            <p className="text-[15px] text-[var(--gr-dim)]">Mulai dari</p>
            <p className="gr-heading mt-1 text-[clamp(24px,2.4vw,34px)]">Rp {formatHarga(startPrice.price)}</p>
            <p className="mt-1 text-[15px] leading-snug text-[var(--gr-soft)]">
              {startPrice.name}
              {startPrice.portion && <span className="block">{formatPortion(startPrice.portion).split(" · ")[0]}</span>}
            </p>
          </div>
        )}
        {branchNames.length > 0 && (
          <div className="mt-8 text-right xl:col-start-3 xl:row-start-1 xl:mt-0">
            <p className="text-[15px] text-[var(--gr-dim)]">Di Cirebon</p>
            <p className="gr-heading mt-1 text-[clamp(24px,2.4vw,34px)]">{branchNames.length} cabang</p>
            <p className="mt-1 text-[15px] leading-snug text-[var(--gr-soft)]">{branchNames.join(", ")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
