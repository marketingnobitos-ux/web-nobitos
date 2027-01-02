import GerabahMenuNav from "@/components/templates/gerabah/GerabahMenuNav";
import { Button, H2, PageHero, Photo, WRAP, categoryAnchor, formatHarga, formatPortion } from "@/components/templates/gerabah/shared";
import { gerabahText } from "@/lib/template-text";
import { trackName } from "@/lib/track";

type Item = { id: string; name: string; description: string | null; price: number; portion: string | null; imageUrl: string | null };
type Category = { id: string; name: string; items: Item[] };

/** Halaman Menu: nama kategori menempel di kiri, foto & daftar harga di kanan, tanpa kartu. */
export default async function GerabahMenu({ tagline, categories }: { tagline: string | null; categories: Category[] }) {
  const GR = await gerabahText();
  return (
    <>
      <PageHero title={GR.menu.title} lead={tagline ?? undefined} />

      {categories.length > 0 ? (
        <>
          <GerabahMenuNav items={categories.map((c) => ({ id: categoryAnchor(c.name), label: c.name }))} />

          <div className={WRAP}>
            {categories.map((c) => {
              const photos = c.items.filter((item) => item.imageUrl);
              const rows = c.items.filter((item) => !item.imageUrl);
              const id = categoryAnchor(c.name);
              return (
                <section key={c.id} id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-32 gap-x-16 gap-y-8 border-b border-[var(--gr-line)] py-16 last:border-0 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <div>
                    <h2 id={`${id}-title`} className={`${H2} lg:sticky lg:top-44`}>
                      {c.name}
                    </h2>
                  </div>

                  <div>
                    {photos.length > 0 && (
                      <ul className="grid gap-x-7 gap-y-11 sm:grid-cols-2">
                        {photos.map((item) => (
                          <li key={item.id} className="gr-muncul">
                            <Photo
                              photo={{ src: item.imageUrl!, alt: `${item.name} Ayam Panggang Wicaksono`, width: 960, height: 720 }}
                              sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 100vw"
                              className="aspect-[4/3]"
                            />
                            <div className="mt-5 flex items-baseline justify-between gap-4">
                              <h3 className="gr-heading text-[21px]">{item.name}</h3>
                              <p className="gr-heading shrink-0 text-[21px] tabular-nums text-[var(--gr-bara)]">{formatHarga(item.price)}</p>
                            </div>
                            {item.portion && <p className="mt-1 text-[15px] text-[var(--gr-dim)]">{formatPortion(item.portion)}</p>}
                            {item.description && <p className="mt-2 text-base leading-[1.6] text-[var(--gr-soft)]">{item.description}</p>}
                          </li>
                        ))}
                      </ul>
                    )}

                    {rows.length > 0 && (
                      <ul className={photos.length ? "mt-10" : ""}>
                        {rows.map((item) => (
                          <li key={item.id} className="flex items-baseline justify-between gap-6 border-b border-[var(--gr-line)] py-4 last:border-0">
                            <div>
                              <h3 className="text-[18px] font-medium tracking-[-0.01em] md:text-[20px]">{item.name}</h3>
                              {(item.portion || item.description) && (
                                <p className="mt-1 text-[15px] text-[var(--gr-dim)]">{[item.portion && formatPortion(item.portion), item.description].filter(Boolean).join(" · ")}</p>
                              )}
                            </div>
                            <p className="shrink-0 text-[18px] font-medium tabular-nums text-[var(--gr-bara)] md:text-[20px]">{formatHarga(item.price)}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <section aria-labelledby="pesan-title" className="bg-[var(--gr-clay)] py-20 md:py-28">
            <div className={`${WRAP} flex flex-wrap items-end justify-between gap-x-16 gap-y-8`}>
              <div>
                <h2 id="pesan-title" className={H2}>
                  Pesan langsung di tempat, ya.
                </h2>
                <p className="mt-5 max-w-[58ch] text-[17px] leading-[1.65] text-[var(--gr-soft)]">
                  {GR.menu.note} {GR.menu.lead}
                </p>
              </div>
              <Button href="/cabang" track={trackName("cabang")}>
                Cari cabang
              </Button>
            </div>
          </section>
        </>
      ) : (
        <p className={`${WRAP} pb-24 text-[var(--gr-soft)]`}>Menu belum tersedia.</p>
      )}
    </>
  );
}
