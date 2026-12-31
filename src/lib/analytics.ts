// Analitik first-party (PRD Bagian 11): rekam event & agregasi untuk dashboard.
// Tidak menyimpan data pribadi: tanpa IP, referrer hanya nama host, pengunjung = UUID acak di cookie.
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { branchKey, normalizeTarget } from "@/lib/track";

/** Cookie ID pengunjung anonim (untuk hitung pengunjung unik). */
export const VISITOR_COOKIE = "nb_vid";
export const VISITOR_MAX_AGE = 365 * 24 * 60 * 60;

const BOT_RE =
  /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|axios|node-fetch|go-http|java\//i;

export function isBot(userAgent: string): boolean {
  return !userAgent || BOT_RE.test(userAgent);
}

export function detectDevice(userAgent: string): "mobile" | "tablet" | "desktop" {
  // Browser di dalam Instagram Android menulis "Android" dua kali ("... Mobile Safari ... Instagram 400 Android (...)"),
  // jadi "mobile" dicari di seluruh teks, bukan hanya sesudah kata Android.
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/android/i.test(userAgent) && !/mobile|instagram/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

export const trackSchema = z
  .object({
    type: z.enum(["pageview", "click"]),
    path: z.string().max(500).startsWith("/"),
    target: z
      .string()
      .max(100)
      .regex(/^[\w\-.:]+$/)
      .optional(),
    referrer: z.string().max(2000).optional(),
    brandSlug: z.string().max(60).optional(),
  })
  .refine((e) => e.type !== "click" || !!e.target, { message: "click butuh target" });

/** "/preview/aminoto/menu?x=1#y" -> "/menu" */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/^\/preview\/[^/]+/, "") || "/";
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
}

/** Hanya nama host referrer; null kalau kosong / dari situs sendiri. */
export function referrerHost(referrer: string | undefined, ownHost: string): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).host.toLowerCase();
    return host && host !== ownHost.toLowerCase() ? host.slice(0, 200) : null;
  } catch {
    return null;
  }
}

// ---------- Tanggal (hari dihitung dalam WIB) ----------

const TZ = "Asia/Jakarta";

/** Tanggal hari ini (WIB) "YYYY-MM-DD". */
export function todayWib(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Awal hari WIB sebagai Date. */
export function startOfDayWib(day: string): Date {
  return new Date(`${day}T00:00:00+07:00`);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

// ---------- Query dashboard ----------

export type DateRange = { from: string; to: string }; // inklusif, WIB

// Kolom createdAt = timestamp tanpa zona (UTC). Bandingkan dengan parameter UTC eksplisit
// supaya tidak tergantung zona waktu sesi Postgres.
const ts = (d: Date) => Prisma.sql`${d.toISOString().replace("Z", "")}::timestamp`;
const rangeSql = ({ from, to }: DateRange) =>
  Prisma.sql`"createdAt" >= ${ts(startOfDayWib(from))} AND "createdAt" < ${ts(startOfDayWib(addDays(to, 1)))}`;
const brandSql = (brandIds: string[]) => Prisma.sql`"brandId" IN (${Prisma.join(brandIds)})`;
const localDay = Prisma.sql`to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}, 'YYYY-MM-DD')`;

const n = (v: bigint | number | null | undefined) => Number(v ?? 0);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 366;
export const DEFAULT_DAYS = 7;

/** Rentang dari URL (?from=&to=). Kosong / tidak valid = 7 hari terakhir. */
export function parseRange(from?: string | null, to?: string | null): DateRange {
  const valid = (d?: string | null): d is string => !!d && DATE_RE.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`));
  const today = todayWib();
  let end = valid(to) ? to : today;
  if (end > today) end = today;
  let start = valid(from) ? from : addDays(end, -(DEFAULT_DAYS - 1));
  if (start > end) start = end;
  if (daysBetween(start, end) >= MAX_DAYS) start = addDays(end, -(MAX_DAYS - 1));
  return { from: start, to: end };
}

/** Potongan waktu [start, end). */
export type Period = { start: Date; end: Date };
const periodSql = ({ start, end }: Period) => Prisma.sql`"createdAt" >= ${ts(start)} AND "createdAt" < ${ts(end)}`;

/**
 * Periode yang dipilih dan periode pembandingnya (sama panjang, tepat sebelumnya).
 * Kalau hari ini ikut, pembanding berhenti di jam yang sama, supaya hari yang belum selesai tidak selalu tampak turun.
 */
export function comparePeriods(range: DateRange, now = new Date()): { current: Period; previous: Period } {
  const days = daysBetween(range.from, range.to) + 1;
  const start = startOfDayWib(range.from);
  const dayEnd = startOfDayWib(addDays(range.to, 1));
  const end = dayEnd > now ? now : dayEnd;
  const back = (d: Date) => new Date(d.getTime() - days * 86_400_000);
  return { current: { start, end }, previous: { start: back(start), end: back(end) } };
}

/** Nama event yang berarti tamu menghubungi cabang (WhatsApp, Maps, telepon), termasuk nama lama di DB. */
export async function getContactTargets(brandIds: string[]): Promise<string[]> {
  if (!brandIds.length) return [];
  const rows = await prisma.$queryRaw<{ target: string }[]>`
    SELECT DISTINCT target FROM "AnalyticsEvent"
    WHERE type = 'click' AND target IS NOT NULL AND ${brandSql(brandIds)}`;
  return rows.map((r) => r.target).filter((t) => /^(wa|maps|tel)_click(:|$)/.test(normalizeTarget(t)));
}
const contactSql = (targets: string[]) =>
  targets.length ? Prisma.sql`(type = 'click' AND target IN (${Prisma.join(targets)}))` : Prisma.sql`FALSE`;

export type Stats = { pageviews: number; visitors: number; contacts: number; clicks: number };
export type BrandStats = Stats & { brandId: string };

/** Angka utama per brand. `contacts` = orang (bukan klik) yang menekan WhatsApp, Maps, atau telepon. */
export async function getStatsByBrand(brandIds: string[], period: Period, targets: string[]): Promise<BrandStats[]> {
  if (!brandIds.length) return [];
  const rows = await prisma.$queryRaw<{ brandId: string; pageviews: bigint; visitors: bigint; contacts: bigint; clicks: bigint }[]>`
    SELECT "brandId",
      COUNT(*) FILTER (WHERE type = 'pageview') AS pageviews,
      COUNT(DISTINCT "sessionId") FILTER (WHERE type = 'pageview') AS visitors,
      COUNT(DISTINCT "sessionId") FILTER (WHERE ${contactSql(targets)}) AS contacts,
      COUNT(*) FILTER (WHERE type = 'click') AS clicks
    FROM "AnalyticsEvent"
    WHERE ${brandSql(brandIds)} AND ${periodSql(period)}
    GROUP BY "brandId"`;
  return rows.map((r) => ({
    brandId: r.brandId,
    pageviews: n(r.pageviews),
    visitors: n(r.visitors),
    contacts: n(r.contacts),
    clicks: n(r.clicks),
  }));
}

/** Jumlah beberapa brand. Cookie pengunjung terpisah per domain, jadi menjumlah tidak menghitung orang yang sama dua kali. */
export function sumStats(rows: Stats[]): Stats {
  return rows.reduce<Stats>(
    (a, r) => ({ pageviews: a.pageviews + r.pageviews, visitors: a.visitors + r.visitors, contacts: a.contacts + r.contacts, clicks: a.clicks + r.clicks }),
    { pageviews: 0, visitors: 0, contacts: 0, clicks: 0 },
  );
}

/** Waktu kunjungan pertama yang pernah tercatat (untuk tahu apakah periode pembanding sudah punya data penuh). */
export async function getFirstVisit(brandIds: string[]): Promise<Date | null> {
  if (!brandIds.length) return null;
  const r = await prisma.analyticsEvent.aggregate({ where: { brandId: { in: brandIds }, type: "pageview" }, _min: { createdAt: true } });
  return r._min.createdAt;
}

export type DailyPoint = { day: string; visitors: number; contacts: number; pageviews: number };
export type BrandDailyPoint = DailyPoint & { brandId: string; clicks: number };

/** Angka per brand per hari WIB. Hari tanpa data tidak ada di hasil. */
export async function getDailyByBrand(brandIds: string[], range: DateRange, targets: string[]): Promise<BrandDailyPoint[]> {
  if (!brandIds.length) return [];
  const rows = await prisma.$queryRaw<
    { brandId: string; day: string; visitors: bigint; contacts: bigint; pageviews: bigint; clicks: bigint }[]
  >`
    SELECT "brandId", ${localDay} AS day,
      COUNT(DISTINCT "sessionId") FILTER (WHERE type = 'pageview') AS visitors,
      COUNT(DISTINCT "sessionId") FILTER (WHERE ${contactSql(targets)}) AS contacts,
      COUNT(*) FILTER (WHERE type = 'pageview') AS pageviews,
      COUNT(*) FILTER (WHERE type = 'click') AS clicks
    FROM "AnalyticsEvent"
    WHERE ${brandSql(brandIds)} AND ${rangeSql(range)}
    GROUP BY "brandId", day`;
  return rows.map((r) => ({
    brandId: r.brandId,
    day: r.day,
    visitors: n(r.visitors),
    contacts: n(r.contacts),
    pageviews: n(r.pageviews),
    clicks: n(r.clicks),
  }));
}

/** Semua tanggal dalam rentang. */
export function daysOf(range: DateRange): string[] {
  const days: string[] = [];
  for (let d = range.from; d <= range.to; d = addDays(d, 1)) days.push(d);
  return days;
}

/** Satu titik per hari dalam rentang (hari tanpa data = 0), semua brand dijumlah. */
export function toTrend(rows: BrandDailyPoint[], range: DateRange): DailyPoint[] {
  const byDay = new Map(daysOf(range).map((day) => [day, { day, visitors: 0, contacts: 0, pageviews: 0 }]));
  for (const r of rows) {
    const p = byDay.get(r.day);
    if (!p) continue;
    p.visitors += r.visitors;
    p.contacts += r.contacts;
    p.pageviews += r.pageviews;
  }
  return [...byDay.values()];
}

/** Pengunjung per jam WIB (0–23), dijumlah dari semua hari dalam rentang. */
export async function getVisitorsByHour(brandIds: string[], range: DateRange): Promise<number[]> {
  const hours = Array<number>(24).fill(0);
  if (!brandIds.length) return hours;
  const rows = await prisma.$queryRaw<{ hour: number; visitors: bigint }[]>`
    SELECT EXTRACT(HOUR FROM ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TZ})::int AS hour,
      COUNT(DISTINCT ("brandId", "sessionId", ${localDay})) AS visitors
    FROM "AnalyticsEvent"
    WHERE type = 'pageview' AND ${brandSql(brandIds)} AND ${rangeSql(range)}
    GROUP BY hour`;
  for (const r of rows) hours[r.hour] = n(r.visitors);
  return hours;
}

export const DIRECT_SOURCE = "Langsung / tidak diketahui";

/** Nama host referrer -> nama asal yang mudah dibaca. */
export function sourceName(host: string | null, ownHosts: Set<string> = new Set()): string {
  if (!host) return DIRECT_SOURCE;
  const h = host.toLowerCase().replace(/^www\./, "");
  if (ownHosts.has(h)) return "Web Nobitos lain";
  if (/chatgpt|openai|perplexity|gemini\.google|copilot|claude\.ai/.test(h)) return "Asisten AI";
  if (/instagram/.test(h)) return "Instagram";
  if (/threads/.test(h)) return "Threads";
  if (/tiktok/.test(h)) return "TikTok";
  if (/facebook|^fb\.|messenger/.test(h)) return "Facebook";
  if (/whatsapp|^wa\.me$/.test(h)) return "WhatsApp";
  if (/(^|\.)google\./.test(h)) return "Google";
  if (/bing\.|yahoo\.|duckduckgo|yandex|ecosia/.test(h)) return "Mesin pencari lain";
  return h;
}

export type SourceStats = { label: string; visitors: number; contacts: number };

/** Asal pengunjung: referrer pertama yang diketahui dalam periode, dan berapa orang dari asal itu yang menghubungi cabang. */
export async function getSources(brandIds: string[], period: Period, targets: string[]): Promise<SourceStats[]> {
  if (!brandIds.length) return [];
  const [rows, domains] = await Promise.all([
    prisma.$queryRaw<{ referrer: string | null; visitors: bigint; contacts: bigint }[]>`
      WITH v AS (
        SELECT DISTINCT ON ("brandId", "sessionId") "brandId", "sessionId", referrer
        FROM "AnalyticsEvent"
        WHERE type = 'pageview' AND ${brandSql(brandIds)} AND ${periodSql(period)}
        ORDER BY "brandId", "sessionId", (referrer IS NULL), "createdAt"
      ), c AS (
        SELECT DISTINCT "brandId", "sessionId"
        FROM "AnalyticsEvent"
        WHERE ${contactSql(targets)} AND ${brandSql(brandIds)} AND ${periodSql(period)}
      )
      SELECT v.referrer, COUNT(*) AS visitors, COUNT(c."sessionId") AS contacts
      FROM v LEFT JOIN c ON c."brandId" = v."brandId" AND c."sessionId" = v."sessionId"
      GROUP BY v.referrer`,
    prisma.domain.findMany({ select: { hostname: true } }),
  ]);
  const own = new Set(domains.map((d) => d.hostname.toLowerCase()));
  const totals = new Map<string, SourceStats>();
  for (const r of rows) {
    const label = sourceName(r.referrer, own);
    const t = totals.get(label) ?? { label, visitors: 0, contacts: 0 };
    t.visitors += n(r.visitors);
    t.contacts += n(r.contacts);
    totals.set(label, t);
  }
  return [...totals.values()].sort((a, b) => b.visitors - a.visitors || a.label.localeCompare(b.label));
}

/** Perangkat (HP & tablet digabung: sebelum 31 Des 2026 sebagian HP Android tercatat sebagai tablet) dan pengunjung yang datang lagi di hari lain. */
export async function getVisitorDetails(brandIds: string[], range: DateRange) {
  if (!brandIds.length) return { handheld: 0, desktop: 0, returning: 0 };
  const [row] = await prisma.$queryRaw<{ handheld: bigint; desktop: bigint; returning: bigint }[]>`
    SELECT COUNT(*) FILTER (WHERE handheld) AS handheld, COUNT(*) FILTER (WHERE NOT handheld) AS desktop,
      COUNT(*) FILTER (WHERE days > 1) AS returning
    FROM (
      SELECT BOOL_OR(COALESCE(device, '') IN ('mobile', 'tablet')) AS handheld, COUNT(DISTINCT ${localDay}) AS days
      FROM "AnalyticsEvent"
      WHERE type = 'pageview' AND "sessionId" IS NOT NULL AND ${brandSql(brandIds)} AND ${rangeSql(range)}
      GROUP BY "brandId", "sessionId"
    ) s`;
  return { handheld: n(row?.handheld), desktop: n(row?.desktop), returning: n(row?.returning) };
}

export async function getTopPages(brandIds: string[], range: DateRange, limit = 10) {
  if (!brandIds.length) return [];
  const rows = await prisma.$queryRaw<{ label: string; count: bigint }[]>`
    SELECT path AS label, COUNT(*) AS count
    FROM "AnalyticsEvent"
    WHERE type = 'pageview' AND ${brandSql(brandIds)} AND ${rangeSql(range)}
    GROUP BY path ORDER BY count DESC, path LIMIT ${limit}`;
  return rows.map((r) => ({ label: r.label, count: n(r.count) }));
}

type ClickCount = { brandId: string; label: string; count: number };

/** Semua klik per brand & nama event, nama lama (sebelum F0.6) sudah diterjemahkan ke nama baru lalu dijumlah ulang. */
async function getClickCounts(brandIds: string[], range: DateRange): Promise<ClickCount[]> {
  if (!brandIds.length) return [];
  const [rows, branches] = await Promise.all([
    prisma.$queryRaw<{ brandId: string; label: string; count: bigint }[]>`
      SELECT "brandId", target AS label, COUNT(*) AS count
      FROM "AnalyticsEvent"
      WHERE type = 'click' AND target IS NOT NULL AND ${brandSql(brandIds)} AND ${rangeSql(range)}
      GROUP BY "brandId", target`,
    prisma.branch.findMany({ where: { brandId: { in: brandIds } }, select: { id: true, name: true } }),
  ]);
  const slugById = new Map(branches.map((b) => [b.id, branchKey(b.name)]));
  const totals = new Map<string, ClickCount>();
  for (const r of rows) {
    const label = normalizeTarget(r.label, slugById);
    const key = `${r.brandId}\u0000${label}`;
    const prev = totals.get(key);
    totals.set(key, { brandId: r.brandId, label, count: (prev?.count ?? 0) + n(r.count) });
  }
  return [...totals.values()];
}

const byCountDesc = <T extends { count: number; label: string }>(a: T, b: T) => b.count - a.count || a.label.localeCompare(b.label);

export async function getTopClicks(brandIds: string[], range: DateRange, limit = 10) {
  const totals = new Map<string, number>();
  for (const c of await getClickCounts(brandIds, range)) totals.set(c.label, (totals.get(c.label) ?? 0) + c.count);
  return [...totals]
    .map(([label, count]) => ({ label, count }))
    .sort(byCountDesc)
    .slice(0, limit);
}

/** Jenis klik yang menghubungi cabang (dipecah per cabang di Dashboard). */
export const CONTACT_KINDS = ["wa", "maps", "tel"] as const;
type ContactKind = (typeof CONTACT_KINDS)[number];

export type BranchClicks = { brandId: string; branch: string; wa: number; maps: number; tel: number; total: number };

/**
 * Rincian klik (ROADMAP F6.1): total per jenis (`wa`, `maps`, `ig`, `menu`, ...) dan klik kontak per cabang.
 * Nama event mengikuti F0.6: `<jenis>_click[:<slug cabang>]`. Klik kontak tanpa cabang (tombol level brand) masuk cabang "".
 */
export async function getClickBreakdown(brandIds: string[], range: DateRange) {
  const counts = await getClickCounts(brandIds, range);
  const kinds = new Map<string, number>();
  const branches = new Map<string, BranchClicks>();
  for (const { brandId, label, count } of counts) {
    const m = label.match(/^([a-z_]+?)_click(?::(.+))?$/);
    const kind = m?.[1] ?? "lainnya";
    kinds.set(kind, (kinds.get(kind) ?? 0) + count);
    if (m && (CONTACT_KINDS as readonly string[]).includes(kind)) {
      const branch = m[2] ?? "";
      const key = `${brandId}\u0000${branch}`;
      const row = branches.get(key) ?? { brandId, branch, wa: 0, maps: 0, tel: 0, total: 0 };
      row[kind as ContactKind] += count;
      row.total += count;
      branches.set(key, row);
    }
  }
  return {
    byKind: [...kinds].map(([label, count]) => ({ label, count })).sort(byCountDesc),
    byBranch: [...branches.values()].sort((a, b) => b.total - a.total || a.branch.localeCompare(b.branch)),
  };
}
