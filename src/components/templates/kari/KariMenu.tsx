import type { Branch, BranchHours } from "@prisma/client";
import KariInfo from "@/components/templates/kari/KariInfo";
import { Judul, Photo, nomor } from "@/components/templates/kari/shared";
import { KARI_MAIN_CATEGORIES, KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { formatRupiah } from "@/lib/format";
import { kariText } from "@/lib/template-text";

type Item = { id: string; name: string; description: string | null; price: number; portion: string | null };
type Category = { id: string; name: string; items: Item[] };

/**
 * Halaman Menu = papan harga untuk dilihat (tanpa pilihan atau tombol pesan), disusun seperti slide "cek harga" di feed:
 * kategori kuah kari di blok oranye bersama fotonya, kategori lain bernomor dengan garis tipis.
 */
export default async function KariMenu({ categories, branch }: { categories: Category[]; branch: (Branch & { hours: BranchHours[] }) | null }) {
  const t = await kariText();
  const signature = categories.find((c) => c.name === KARI_MAIN_CATEGORIES[0]);
  const rest = categories.filter((c) => c !== signature);
  const first = signature ? 1 : 0;
  return (
    <>
      <div className="kr-wrap pb-12 pt-12 md:pb-20 md:pt-20">
        <h1 className="kr-judul max-w-[17ch] text-[clamp(40px,6.4vw,100px)]">
          <Judul text={t.menu.title} />
        </h1>
      </div>

      {signature && (
        <section aria-labelledby="menu-utama" className="kr-blok kr-oranye">
          <div className="kr-wrap grid items-center gap-x-16 md:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)]">
            <div className="py-12 max-md:pt-2 md:py-24">
              <h2 id="menu-utama" className="flex items-baseline gap-5 text-[clamp(24px,2.4vw,34px)] tracking-[-0.03em]">
                <span aria-hidden>{nomor(0)}</span>
                <b>{signature.name}</b>
              </h2>
              <ul className="mt-6 border-b border-[var(--kr-garis)] md:mt-10">
                {signature.items.map((i) => (
                  <li key={i.id} className="kr-garis-atas py-6 md:py-8">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 text-[clamp(30px,3.5vw,52px)] leading-[1.08] tracking-[-0.04em]">
                      <span>{i.name}</span>
                      <b className="tabular-nums">{formatRupiah(i.price)}</b>
                    </p>
                    {i.description && <p className="mt-2 text-[19px] font-bold leading-snug">{i.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
            {/* Piring keluar sedikit dari blok, ke bagian krem di atasnya. */}
            <Photo photo={KARI_PHOTOS.piring} sizes="(min-width: 768px) 40vw, 80vw" priority className="kr-sajian mx-auto h-auto w-full max-w-[600px] max-md:order-first max-md:-mt-6 max-md:w-[82%] md:-mt-28" />
          </div>
        </section>
      )}

      <div className="kr-wrap pt-6 md:pt-10">
        {rest.map((c, n) => (
          <section key={c.id} aria-label={c.name} className="grid gap-x-8 border-b border-[var(--kr-garis)] py-10 last-of-type:border-b-0 md:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] md:py-16">
            <div className="flex items-baseline gap-5 md:sticky md:top-[calc(var(--kr-kepala)+32px)] md:block md:self-start">
              <span aria-hidden className="text-[clamp(28px,4.4vw,64px)] leading-none tracking-[-0.04em] text-[var(--kr-oranye)]">
                {nomor(n + first)}
              </span>
              <h2 className="text-[clamp(28px,3vw,44px)] font-bold leading-none tracking-[-0.04em] md:mt-4">{c.name}</h2>
              {c.name === "Tambahan" && (
                <div aria-hidden className="mt-10 hidden items-center md:flex">
                  <Photo photo={KARI_PHOTOS.nasi} sizes="190px" decorative className="kr-sajian h-auto w-[clamp(120px,13vw,190px)]" />
                  <Photo photo={KARI_PHOTOS.sambal} sizes="130px" decorative className="kr-sajian -ml-5 h-auto w-[clamp(80px,9vw,130px)]" />
                  <Photo photo={KARI_PHOTOS.bawang} sizes="130px" decorative className="kr-sajian -ml-3 h-auto w-[clamp(80px,9vw,130px)]" />
                </div>
              )}
            </div>
            <ul className="max-md:mt-5">
              {c.items.map((i) => (
                <li key={i.id} className="flex items-baseline justify-between gap-6 border-t border-[var(--kr-garis)] py-3.5 text-xl first:border-t-0 md:py-4 md:text-2xl md:first:pt-0">
                  <span className="tracking-[-0.015em]">
                    {i.name}
                    {(i.portion || i.description) && <span className="block text-base tracking-normal">{i.portion ?? i.description}</span>}
                  </span>
                  <b className="shrink-0 tabular-nums text-[var(--kr-oranye)]">{formatRupiah(i.price)}</b>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {branch && <KariInfo branch={branch} landmark={t.cabang.landmark} payment={t.cabang.payment} order={t.cabang.order} />}
        <p className="mt-10 text-base">{t.menu.note}</p>
      </div>
    </>
  );
}
