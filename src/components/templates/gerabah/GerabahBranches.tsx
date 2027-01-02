import type { Branch, BranchHours } from "@prisma/client";
import OpenBadge from "@/components/public/OpenBadge";
import GerabahMap from "@/components/templates/gerabah/GerabahMap";
import WeekStrip from "@/components/templates/gerabah/HoursViz";
import { Button, H2, InstagramIcon, PageHero, TextLink, TikTokIcon, WRAP, hoursSummary } from "@/components/templates/gerabah/shared";
import { mapsLink, telUrl, whatsappUrl } from "@/lib/format";
import { isCompleteWeek } from "@/lib/hours";
import { waMessage } from "@/lib/site";
import { gerabahText } from "@/lib/template-text";
import { branchKey, trackName } from "@/lib/track";

type Props = {
  brandName: string;
  branches: (Branch & { hours: BranchHours[] })[];
  instagramUrl: string | null;
  tiktokUrl: string | null;
};

/** Halaman Cabang: satu cabang satu baris, info di kiri dan peta di kanan. */
export default async function GerabahBranches({ brandName, branches, instagramUrl, tiktokUrl }: Props) {
  const GR = await gerabahText();
  return (
    <>
      <PageHero title={branches.length === 1 ? ["Cabang", branches[0].name] : GR.branches.title} lead={GR.branches.lead} />

      <div className={`${WRAP} pb-24 md:pb-36`}>
        {branches.length === 0 && <p className="text-[var(--gr-soft)]">Info cabang belum tersedia.</p>}
        {branches.map((b) => {
          const key = branchKey(b.name);
          const hours = isCompleteWeek(b.hours) ? b.hours : null;
          const sum = hours && hoursSummary(hours);
          const landmark = GR.branchInfo[b.name]?.landmark;
          return (
            <section key={b.id} id={key} aria-labelledby={`cabang-${key}`} className="grid scroll-mt-24 gap-x-16 gap-y-8 border-t border-[var(--gr-line)] py-12 md:py-16 lg:grid-cols-[1fr_1.15fr] xl:gap-x-24">
              <div className="flex flex-col">
                <h2 id={`cabang-${key}`} className={H2}>
                  {b.name}
                </h2>
                <p className="mt-5 max-w-[44ch] text-[17px] leading-[1.6] text-[var(--gr-soft)]">{b.address}</p>
                {landmark && <p className="mt-1.5 max-w-[44ch] text-[15px] leading-[1.6] text-[var(--gr-dim)]">{landmark}</p>}

                {sum && hours ? (
                  <div className="mt-8">
                    <p className="gr-heading text-[clamp(24px,2.4vw,32px)] tabular-nums">
                      {sum.range} <span className="text-[var(--gr-dim)]">WIB</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-[var(--gr-soft)]">
                      <span>{sum.days}</span>
                      <OpenBadge hours={hours} />
                    </div>
                    <WeekStrip hours={hours} className="mt-5" />
                  </div>
                ) : (
                  <p className="mt-8 text-[var(--gr-soft)]">{b.openHours ?? "Jam buka belum tersedia."}</p>
                )}

                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 lg:mt-auto lg:pt-10">
                  <Button href={mapsLink(b)} external track={trackName("maps", key)}>
                    Buka di Google Maps
                  </Button>
                  {b.whatsapp && (
                    <TextLink href={whatsappUrl(b.whatsapp, waMessage(brandName, b.name))} external track={trackName("wa", key)}>
                      WhatsApp
                    </TextLink>
                  )}
                  {b.phone && (
                    <a href={telUrl(b.phone)} data-track={trackName("tel", key)} className="gr-link">
                      <span>Telepon {b.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              <GerabahMap branch={b} className="aspect-[4/3] w-full rounded-[20px] lg:min-h-[460px] lg:rounded-[28px]" />
            </section>
          );
        })}

        {(instagramUrl || tiktokUrl) && (
          <section aria-labelledby="sosmed-title" className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-[var(--gr-line)] pt-12 md:pt-16">
            <h2 id="sosmed-title" className="gr-heading text-[clamp(24px,2.6vw,34px)]">
              {GR.branches.follow}
            </h2>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              {instagramUrl && (
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("ig")} className="gr-link">
                  <InstagramIcon /> <span>Instagram</span>
                </a>
              )}
              {tiktokUrl && (
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-track={trackName("tiktok")} className="gr-link">
                  <TikTokIcon /> <span>TikTok</span>
                </a>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
