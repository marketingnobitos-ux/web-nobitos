import Link from "next/link";
import type { Brand } from "@prisma/client";
import { KARI_NAV, Photo, rapat } from "@/components/templates/kari/shared";
import { KARI_NEIGHBOR, KARI_PHOTOS } from "@/data/brands/ayam-goreng-kari";
import { mapsLink } from "@/lib/format";
import { summarizeWeek } from "@/lib/hours";
import { prisma } from "@/lib/prisma";
import { socialHandle } from "@/lib/site";
import { kariText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

export default async function KariFooter({ brand }: { brand: Brand }) {
  const [t, branches] = await Promise.all([
    kariText(),
    prisma.branch.findMany({ where: { brandId: brand.id }, orderBy: { order: "asc" }, include: { hours: true } }),
  ]);
  return (
    <footer className="kr-blok mt-16 border-t border-[var(--kr-garis)] md:mt-24">
      <div className="kr-wrap grid gap-10 py-14 sm:grid-cols-2 md:py-20 lg:grid-cols-[auto_1fr_auto_auto] lg:gap-16">
        <Photo photo={KARI_PHOTOS.logo} sizes="200px" className="h-auto w-[200px]" />
        <div className="space-y-6">
          {branches.map((b) => (
            <div key={b.id} className="max-w-[34ch] leading-relaxed">
              <p>{rapat(b.address)}</p>
              <p className="mt-2 font-bold">{summarizeWeek(b.hours) ?? b.openHours}</p>
              <a href={mapsLink(b)} target="_blank" rel="noopener noreferrer" data-track={trackName("maps", branchKey(b.name))} className="kr-tautan mt-3 inline-block">
                Google Maps
              </a>
            </div>
          ))}
        </div>
        <nav aria-label="Navigasi footer">
          <ul className="space-y-3 font-bold">
            {KARI_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="space-y-3">
          {brand.instagramUrl && (
            <li>
              <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className="kr-tautan break-all">
                {socialHandle(brand.instagramUrl)}
              </a>
            </li>
          )}
          <li>
            <a href={KARI_NEIGHBOR.url} className="kr-tautan">
              {KARI_NEIGHBOR.name}
            </a>
          </li>
        </ul>
      </div>
      <div className="kr-wrap flex flex-col gap-1 border-t border-[var(--kr-garis)] pb-24 pt-6 text-sm text-[var(--kr-cokelat)]/75 sm:flex-row sm:justify-between sm:pb-8">
        <p>
          © {new Date().getFullYear()} {brand.name}
        </p>
        <p className="sm:pr-44">{t.footer.note}</p>
      </div>
    </footer>
  );
}
