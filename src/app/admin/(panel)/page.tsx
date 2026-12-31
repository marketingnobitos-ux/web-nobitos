import Link from "next/link";
import AutoRefresh from "@/components/admin/AutoRefresh";
import HoursChart from "@/components/admin/HoursChart";
import TrendChart from "@/components/admin/TrendChart";
import { PublishBadge } from "@/components/admin/fields";
import { listAccessibleBrands, requireAdmin } from "@/lib/admin";
import {
  DIRECT_SOURCE,
  addDays,
  comparePeriods,
  daysBetween,
  getClickBreakdown,
  getContactTargets,
  getDailyByBrand,
  getFirstVisit,
  getSources,
  getStatsByBrand,
  getTopClicks,
  getTopPages,
  getVisitorDetails,
  getVisitorsByHour,
  parseRange,
  sumStats,
  todayWib,
  toTrend,
  type BranchClicks,
  type SourceStats,
} from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { branchKey } from "@/lib/track";

export const metadata = { title: "Ringkasan" };

const shortFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const todayFmt = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const asDate = (day: string) => new Date(`${day}T00:00:00Z`);
const num = (n: number) => n.toLocaleString("id-ID");
const pct = (part: number, whole: number) => (whole ? Math.min(100, (part / whole) * 100) : 0);
const pctText = (v: number) => `${v.toLocaleString("id-ID", { maximumFractionDigits: v < 10 ? 1 : 0 })}%`;
const hourText = (h: number) => `${String(h).padStart(2, "0")}.00`;

const QUICK = [
  { days: 1, label: "Hari ini" },
  { days: 7, label: "7 hari" },
  { days: 30, label: "30 hari" },
  { days: 90, label: "90 hari" },
];
const MAX_SOURCES = 5;
const MAX_BRANCHES = 6;

type Search = { from?: string; to?: string; brand?: string };

// Ringkasan harian. Urutan mengikuti pertanyaan yang paling sering: berapa yang datang, naik atau turun, dari mana,
// dan berapa yang menghubungi cabang. Data teknis ada di "Rincian lain" di bawah.
// Filter brand ada di pil "Brand aktif" di atas (BrandSwitcher).
export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<Search> }) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const range = parseRange(params.from, params.to);
  const now = new Date();
  const { current, previous } = comparePeriods(range, now);

  const accessible = await listAccessibleBrands(admin);
  const selected = accessible.find((b) => b.id === params.brand);
  const allIds = accessible.map((b) => b.id);
  const brandIds = selected ? [selected.id] : allIds;
  const targets = await getContactTargets(allIds);

  const [statsNow, statsBefore, daily, sources, hours, firstVisit, details, topPages, topClicks, clicks, brandMeta, branchRows] = await Promise.all([
    getStatsByBrand(allIds, current, targets),
    getStatsByBrand(allIds, previous, targets),
    getDailyByBrand(brandIds, range, targets),
    getSources(brandIds, current, targets),
    getVisitorsByHour(brandIds, range),
    getFirstVisit(brandIds),
    getVisitorDetails(brandIds, range),
    getTopPages(brandIds, range),
    getTopClicks(brandIds, range, 8),
    getClickBreakdown(brandIds, range),
    prisma.brand.findMany({ where: { id: { in: allIds } }, select: { id: true, colorPrimary: true, isPublished: true } }),
    prisma.branch.findMany({ where: { brandId: { in: brandIds } }, select: { brandId: true, name: true } }),
  ]);

  const inScope = (r: { brandId: string }) => brandIds.includes(r.brandId);
  const total = sumStats(statsNow.filter(inScope));
  const before = sumStats(statsBefore.filter(inScope));
  const rate = pct(total.contacts, total.visitors);
  const rateBefore = pct(before.contacts, before.visitors);
  // Pembanding hanya ditampilkan kalau pencatatan sudah berjalan sejak awal periode sebelumnya.
  const comparable = !!firstVisit && firstVisit <= previous.start && before.visitors > 0;

  const nowById = new Map(statsNow.map((s) => [s.brandId, s]));
  const beforeById = new Map(statsBefore.map((s) => [s.brandId, s]));
  const metaById = new Map(brandMeta.map((b) => [b.id, b]));
  const rows = accessible
    .map((b) => ({ ...b, ...metaById.get(b.id), ...(nowById.get(b.id) ?? { pageviews: 0, visitors: 0, contacts: 0, clicks: 0 }), before: beforeById.get(b.id)?.visitors ?? 0 }))
    .sort((a, b) => b.visitors - a.visitors || a.name.localeCompare(b.name));
  const brandName = new Map(accessible.map((b) => [b.id, b.name]));
  const branchName = new Map(branchRows.map((b) => [`${b.brandId}/${branchKey(b.name)}`, b.name]));

  const today = todayWib();
  const days = daysBetween(range.from, range.to) + 1;
  const includesToday = range.to === today;
  const quick = includesToday ? QUICK.find((q) => q.days === days) : undefined;
  const rangeLabel = days === 1 ? shortFmt.format(asDate(range.from)) : `${shortFmt.format(asDate(range.from))} – ${shortFmt.format(asDate(range.to))}`;
  const periodText = quick ? (quick.days === 1 ? "Hari ini" : `${quick.label} terakhir`) : rangeLabel;
  const beforeText = days === 1 ? (includesToday ? "kemarin di jam yang sama" : "hari sebelumnya") : `${days} hari sebelumnya`;
  const topSource = sources.find((s) => s.label !== DIRECT_SOURCE);
  const peakHour = hours.indexOf(Math.max(...hours));
  const query = (from: string, to: string) => new URLSearchParams({ from, to, ...(selected ? { brand: selected.id } : {}) }).toString();

  const branchRow = (r: BranchClicks) => (
    <div key={`${r.brandId}/${r.branch}`} className="rounded-[20px] bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[15px] font-bold leading-snug">
            {r.branch ? (branchName.get(`${r.brandId}/${r.branch}`) ?? humanize(r.branch)) : "Tombol umum"}
          </span>
          {!selected && <span className="block text-xs text-[#5b6157]">{brandName.get(r.brandId)}</span>}
        </span>
        <span className="text-2xl font-semibold leading-none tabular-nums tracking-tight">{r.total}</span>
      </div>
      <p className="mt-2 flex flex-wrap gap-1">
        {(
          [
            ["WhatsApp", r.wa],
            ["Maps", r.maps],
            ["Telepon", r.tel],
          ] as const
        )
          .filter(([, n]) => n > 0)
          .map(([k, n]) => (
            <span key={k} className="rounded-full bg-[#e3eeda] px-2.5 py-1 text-xs font-bold">
              {k} {n}
            </span>
          ))}
      </p>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <AutoRefresh seconds={60} />

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className="adm-title">Ringkasan</h1>
        <p className="text-sm text-[#d4dcc8]">
          <span className="capitalize">{todayFmt.format(now)}</span> · data sampai {timeFmt.format(now)} WIB
        </p>
      </div>

      {/* Rentang tanggal + unduh */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Rentang tanggal">
        {QUICK.map((q) => (
          <Link key={q.days} href={`/admin?${query(addDays(today, -(q.days - 1)), today)}`} aria-current={quick === q ? "true" : undefined} className="adm-chip !h-11 !px-4 !text-sm lg:!px-5">
            {q.label}
          </Link>
        ))}
        <details className="relative">
          <summary aria-current={quick ? undefined : "true"} className="adm-chip !h-11 cursor-pointer list-none !px-4 !text-sm lg:!px-5 [&::-webkit-details-marker]:hidden">
            {quick ? "Pilih tanggal" : rangeLabel}
          </summary>
          <form method="get" className="adm-light fixed inset-x-4 top-1/3 z-40 flex flex-col gap-3 rounded-[28px] bg-[#eef0e2] p-5 shadow-2xl sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2 sm:w-72">
            <p className="font-bold">Pilih tanggal</p>
            {selected && <input type="hidden" name="brand" value={selected.id} />}
            <label className="text-sm font-semibold">
              Dari
              <input type="date" name="from" defaultValue={range.from} max={range.to} className="adm-input mt-1" />
            </label>
            <label className="text-sm font-semibold">
              Sampai
              <input type="date" name="to" defaultValue={range.to} max={todayWib()} className="adm-input mt-1" />
            </label>
            <div className="flex items-center gap-3">
              <button type="submit" className="adm-btn-dark">
                Terapkan
              </button>
              <Link href={`/admin${selected ? `?brand=${selected.id}` : ""}`} className="text-sm font-semibold text-[#2f3d29] hover:underline">
                Reset
              </Link>
            </div>
          </form>
        </details>
        <a href={`/admin/unduh?${query(range.from, range.to)}`} download className="adm-btn-ghost sm:ml-auto">
          Unduh laporan (Excel)
        </a>
      </div>

      {/* Kesimpulan + angka utama */}
      <section className="adm-light adm-card" aria-label="Kesimpulan">
        <p className="text-[17px] leading-relaxed sm:text-xl">
          {total.visitors === 0 ? (
            <>
              <strong>{periodText}</strong> belum ada pengunjung{selected ? ` di web ${selected.name}` : ""}.
            </>
          ) : (
            <>
              <strong>{periodText}</strong> ada <strong>{num(total.visitors)} pengunjung</strong>
              {selected ? ` di web ${selected.name}` : ""}
              {comparable && <>, {changeText(total.visitors, before.visitors, beforeText)}</>}.{" "}
              {topSource && (
                <>
                  Asal terbanyak yang diketahui: <strong>{topSource.label}</strong>.{" "}
                </>
              )}
              {total.contacts > 0 ? (
                <>
                  <strong>{num(total.contacts)} orang</strong> menekan WhatsApp, Maps, atau telepon.
                </>
              ) : (
                "Belum ada yang menekan WhatsApp, Maps, atau telepon."
              )}
            </>
          )}
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          <Kpi label="Pengunjung" hint="orang yang membuka web" value={num(total.visitors)} change={comparable ? percentChange(total.visitors, before.visitors) : null} />
          <Kpi label="Menghubungi cabang" hint="menekan WhatsApp, Maps, telepon" value={num(total.contacts)} change={comparable ? percentChange(total.contacts, before.contacts) : null} />
          <Kpi label="Rasio kontak" hint="dari semua pengunjung" value={pctText(rate)} change={comparable ? pointChange(rate, rateBefore) : null} />
          <Kpi label="Halaman dibuka" hint="total semua halaman" value={num(total.pageviews)} change={comparable ? percentChange(total.pageviews, before.pageviews) : null} />
        </dl>
        <p className="mt-3 text-[13px] text-[#5b6157]">
          {comparable ? `Naik atau turun dibandingkan ${beforeText}.` : "Belum ada pembanding: pencatatan belum berjalan penuh di periode sebelumnya."}
        </p>
      </section>

      {/* Tren + asal */}
      <div className="flex flex-wrap gap-5">
        <section className="adm-dark adm-card flex min-w-0 flex-[999_1_520px] flex-col gap-4">
          <CardTitle title={days === 1 ? "Pengunjung per jam" : "Pengunjung per hari"} note={rangeLabel} dark />
          {days === 1 ? <HoursChart hours={hours} /> : <TrendChart data={toTrend(daily, range)} />}
        </section>
        <section className="adm-light adm-card flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <CardTitle title="Dari mana mereka datang" />
          <SourceList sources={sources} total={total.visitors} />
        </section>
      </div>

      {/* Per brand + jam ramai, kontak per cabang */}
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <section className="adm-light adm-card">
            <CardTitle title="Per brand" note="Ketuk nama untuk melihat satu brand" />
            <table className="mt-2 w-full border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-[13px] text-[#5b6157]">
                  <th className="w-full px-3 font-semibold">Brand</th>
                  <th className="px-2 text-right font-semibold sm:px-3">Pengunjung</th>
                  <th className="px-2 text-right font-semibold sm:px-3">
                    <span className="sm:hidden">Kontak</span>
                    <span className="hidden sm:inline">Menghubungi</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id} className={selected?.id === b.id ? "bg-[#dcebcb]" : "bg-white"}>
                    <td className="rounded-l-2xl p-3 font-bold">
                      <Link href={`/admin?${new URLSearchParams({ from: range.from, to: range.to, brand: b.id })}`} className="flex items-center gap-2.5 hover:underline">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: b.colorPrimary }} />
                        {b.name}
                      </Link>
                      {!b.isPublished && <PublishBadge published={false} />}
                    </td>
                    <td className="p-2 text-right tabular-nums sm:p-3">
                      <span className="block text-base font-bold">{num(b.visitors)}</span>
                      {comparable && <Change change={b.before ? percentChange(b.visitors, b.before) : null} fallback={b.visitors ? "baru" : ""} />}
                    </td>
                    <td className="rounded-r-2xl p-2 text-right tabular-nums sm:p-3">
                      <span className="block text-base font-bold">{num(b.contacts)}</span>
                      <span className="text-xs text-[#5b6157]">{b.visitors ? pctText(pct(b.contacts, b.visitors)) : "–"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {days > 1 && (
            <section className="adm-dark adm-card flex flex-col gap-4">
              <CardTitle
                title="Jam ramai"
                note={total.visitors ? `Paling ramai pukul ${hourText(peakHour)}–${hourText((peakHour + 1) % 24)} WIB` : undefined}
                dark
              />
              <HoursChart hours={hours} />
            </section>
          )}
        </div>

        <section className="adm-light adm-card flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
          <CardTitle title="Tombol kontak per cabang" note="jumlah klik" />
          {clicks.byBranch.length === 0 ? (
            <p className="text-sm text-[#5b6157]">Belum ada klik WhatsApp, Maps, atau telepon.</p>
          ) : (
            <>
              {clicks.byBranch.slice(0, MAX_BRANCHES).map(branchRow)}
              {clicks.byBranch.length > MAX_BRANCHES && (
                <details>
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-[#2f3d29] hover:underline">
                    {clicks.byBranch.length - MAX_BRANCHES} cabang lain
                  </summary>
                  <div className="mt-1 flex flex-col gap-2.5">{clicks.byBranch.slice(MAX_BRANCHES).map(branchRow)}</div>
                </details>
              )}
            </>
          )}
        </section>
      </div>

      {/* Data teknis, tertutup supaya halaman harian tetap ringkas */}
      <details className="adm-light adm-card group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-[17px] font-bold">Rincian lain</span>
            <span className="block text-[13px] text-[#5b6157]">Halaman terbanyak, perangkat, pengunjung kembali, dan semua klik</span>
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        <div className="mt-5 grid gap-x-10 gap-y-8 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <BarList title="Halaman terbanyak dibuka" items={topPages} unit="kali" empty="Belum ada." mono />
            <BarList
              title="Perangkat"
              items={[
                { label: "HP & tablet", count: details.handheld },
                { label: "Laptop & komputer", count: details.desktop },
              ].filter((d) => d.count > 0)}
              unit="orang"
              empty="Belum ada."
            />
            {days > 1 && (
              <p className="text-sm">
                <strong>{num(details.returning)} orang</strong> datang lagi di hari lain ({pctText(pct(details.returning, details.handheld + details.desktop))} dari pengunjung).
              </p>
            )}
          </div>
          <div className="flex flex-col gap-8">
            <BarList title="Klik per jenis" items={clicks.byKind.map((k) => ({ label: kindLabel(k.label), count: k.count }))} unit="klik" empty="Belum ada klik." />
            <BarList title="Nama event klik terbanyak" items={topClicks} unit="klik" empty="Belum ada klik." mono />
          </div>
        </div>
      </details>
    </div>
  );
}

type ChangeValue = { dir: "up" | "down" | "same"; text: string };

function percentChange(now: number, before: number): ChangeValue | null {
  if (!before) return null;
  const v = Math.round(((now - before) / before) * 100);
  return { dir: v > 0 ? "up" : v < 0 ? "down" : "same", text: v === 0 ? "sama" : `${Math.abs(v).toLocaleString("id-ID")}%` };
}

/** Selisih dua persentase, dalam poin. */
function pointChange(now: number, before: number): ChangeValue {
  const v = Math.round((now - before) * 10) / 10;
  return { dir: v > 0 ? "up" : v < 0 ? "down" : "same", text: v === 0 ? "sama" : `${Math.abs(v).toLocaleString("id-ID")} poin` };
}

function changeText(now: number, before: number, beforeText: string): string {
  const c = percentChange(now, before);
  if (!c || c.dir === "same") return `sama dengan ${beforeText}`;
  return `${c.dir === "up" ? "naik" : "turun"} ${c.text} dari ${beforeText}`;
}

/** Naik / turun: panah + kata untuk pembaca layar, jadi artinya tidak hanya dari warna. */
function Change({ change, fallback = "" }: { change: ChangeValue | null; fallback?: string }) {
  if (!change) return fallback ? <span className="text-xs text-[#5b6157]">{fallback}</span> : null;
  if (change.dir === "same") return <span className="text-xs font-semibold text-[#5b6157]">{change.text}</span>;
  const up = change.dir === "up";
  return (
    <span className={`whitespace-nowrap text-xs font-bold ${up ? "text-[#2f6b1f]" : "text-[#a3341f]"}`}>
      <span aria-hidden>{up ? "▲" : "▼"} </span>
      <span className="sr-only">{up ? "naik" : "turun"} </span>
      {change.text}
    </span>
  );
}

function Kpi({ label, hint, value, change }: { label: string; hint: string; value: string; change: ChangeValue | null }) {
  return (
    <div className="flex flex-col rounded-3xl bg-white p-3.5 sm:p-5">
      <dt>
        <span className="block text-sm font-bold sm:text-[15px]">{label}</span>
        <span className="block text-xs leading-snug text-[#5b6157]">{hint}</span>
      </dt>
      <dd className="mt-auto flex flex-wrap items-baseline gap-x-2.5 gap-y-1 pt-3">
        <span className="text-[32px] font-semibold leading-none tracking-tight sm:text-[42px]">{value}</span>
        <Change change={change} />
      </dd>
    </div>
  );
}

function CardTitle({ title, note, dark }: { title: string; note?: string; dark?: boolean }) {
  return (
    <div>
      <h2 className="text-[17px] font-bold">{title}</h2>
      {note && <p className={`text-[13px] ${dark ? "text-[#a9aca3]" : "text-[#5b6157]"}`}>{note}</p>}
    </div>
  );
}

function SourceList({ sources, total }: { sources: SourceStats[]; total: number }) {
  if (!sources.length) return <p className="text-sm text-[#5b6157]">Belum ada pengunjung dalam rentang ini.</p>;
  const shown = sources.slice(0, MAX_SOURCES);
  const rest = sources.slice(MAX_SOURCES);
  if (rest.length) {
    shown.push({ label: "Lainnya", visitors: rest.reduce((a, s) => a + s.visitors, 0), contacts: rest.reduce((a, s) => a + s.contacts, 0) });
  }
  return (
    <ul className="flex flex-col gap-3.5">
      {shown.map((s) => (
        <li key={s.label}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate font-semibold">{s.label}</span>
            <span className="shrink-0 tabular-nums">
              <strong>{num(s.visitors)}</strong> <span className="text-[#5b6157]">({pctText(pct(s.visitors, total))})</span>
            </span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-[#d8dcc9]">
            <div className="h-2.5 rounded-full bg-[#45593c]" style={{ width: `${pct(s.visitors, total)}%` }} />
          </div>
          <p className="mt-1 text-xs text-[#5b6157]">{num(s.contacts)} orang menghubungi cabang</p>
        </li>
      ))}
    </ul>
  );
}

const KIND_LABEL: Record<string, string> = {
  wa: "WhatsApp",
  maps: "Google Maps",
  tel: "Telepon",
  ig: "Instagram",
  tiktok: "TikTok",
  threads: "Threads",
  sosmed: "Sosial media lain",
  menu: "Lihat menu",
  cabang: "Lihat cabang",
  cerita: "Lihat cerita",
  galeri: "Lihat galeri",
  beranda: "Ke beranda",
  menu_item: "Kartu menu andalan",
  promo: "Promo",
  picker: "Pemilih menu",
  picker_result: "Hasil pemilih menu",
};

const kindLabel = (kind: string) => KIND_LABEL[kind] ?? kind;

/** "amg-ciledug" -> "Amg Ciledug" (cadangan bila nama cabang tidak ditemukan). */
const humanize = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Daftar dengan batang hijau zaitun (di kartu krem). */
function BarList({ title, items, unit, empty, mono }: { title: string; items: { label: string; count: number }[]; unit: string; empty: string; mono?: boolean }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[15px] font-bold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-[#5b6157]">{empty}</p>
      ) : (
        items.map((it) => (
          <div key={it.label}>
            <div className="flex justify-between gap-3 text-sm">
              <span className={`truncate font-semibold ${mono ? "font-mono text-[13px]" : ""}`}>{it.label}</span>
              <span className="shrink-0 tabular-nums text-[#5b6157]">{num(it.count)} {unit}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-[#d8dcc9]">
              <div className="h-2.5 rounded-full bg-[#45593c]" style={{ width: `${(it.count / max) * 100}%` }} />
            </div>
          </div>
        ))
      )}
    </div>
  );
}
