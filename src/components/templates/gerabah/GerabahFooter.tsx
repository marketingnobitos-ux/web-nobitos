import Link from "next/link";
import type { Brand } from "@prisma/client";
import { GERABAH_NAV, InstagramIcon, TikTokIcon, WRAP, hoursSummary } from "@/components/templates/gerabah/shared";
import { mapsLink } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { gerabahText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

/** Footer: slogan, navigasi, lalu satu baris per cabang (jam & Maps). Alamat lengkap ada di halaman Cabang. */
export default async function GerabahFooter({ brand }: { brand: Brand }) {
  const GR = await gerabahText();
  const branches = await prisma.branch.findMany({
    where: { brandId: brand.id },
    orderBy: { order: "asc" },
    select: { name: true, address: true, mapsUrl: true, lat: true, lng: true, hours: { select: { dayOfWeek: true, isClosed: true, opens: true, closes: true } } },
  });
  const link = "inline-flex min-h-11 items-center transition-colors duration-300 hover:text-[var(--gr-bara)]";

  return (
    <footer className="border-t border-[var(--gr-line)] bg-[var(--gr-char)] text-white">
      <div className={`${WRAP} grid gap-x-16 gap-y-12 pb-10 pt-16 md:pt-20 lg:grid-cols-[1fr_1.35fr]`}>
        <div>
          <Link href="/" className="inline-flex items-center gap-4">
            {brand.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoUrl} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 rounded-full object-contain" />
            )}
            <span>
              <span className="gr-heading block text-[20px]">{brand.name}</span>
              <span className="mt-0.5 block text-base text-[var(--gr-bara)]">{GR.slogan}</span>
            </span>
          </Link>
          <nav aria-label="Navigasi footer" className="mt-7 flex flex-wrap gap-x-7 text-base font-medium">
            {GERABAH_NAV.map((item) => (
              <Link key={item.href} href={item.href} className={link}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-1 flex flex-wrap gap-x-7 text-base font-medium">
            {brand.instagramUrl && (
              <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className={`${link} gap-2`}>
                <InstagramIcon /> Instagram
              </a>
            )}
            {brand.tiktokUrl && (
              <a href={brand.tiktokUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("tiktok")} className={`${link} gap-2`}>
                <TikTokIcon /> TikTok
              </a>
            )}
          </div>
        </div>

        <ul className="self-center">
          {branches.map((b) => {
            const sum = hoursSummary(b.hours);
            return (
              <li key={b.name} className="grid grid-cols-[1fr_auto] items-center gap-x-6 border-b border-[var(--gr-line)] py-1.5 last:border-0 sm:grid-cols-[8rem_1fr_auto]">
                <span className="font-semibold">{b.name}</span>
                {sum && (
                  <span className="order-last col-span-2 -mt-1 pb-2 text-[15px] tabular-nums text-[var(--gr-soft)] sm:order-none sm:col-span-1 sm:mt-0 sm:pb-0">
                    {sum.range} WIB, {sum.days.replace("Setiap", "setiap")}
                  </span>
                )}
                <a
                  href={mapsLink(b)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track={trackName("maps", branchKey(b.name))}
                  aria-label={`Google Maps cabang ${b.name}`}
                  className={`${link} text-[15px] font-medium`}
                >
                  Google Maps
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={`${WRAP} flex flex-col gap-1.5 pb-10 text-[14px] text-[var(--gr-dim)] sm:flex-row sm:justify-between`}>
        <p>
          &copy; {new Date().getFullYear()} {brand.name}
        </p>
        <p>{GR.footer.note}</p>
      </div>
    </footer>
  );
}
