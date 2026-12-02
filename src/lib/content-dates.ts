// Tanggal terakhir isi brand berubah, untuk lastmod di /sitemap.xml (audit SEO 2 Des 2026: lastmod macet di
// Brand.updatedAt, padahal menu/cabang/jam/foto sudah berubah). Diambil yang paling baru dari:
// - Brand.updatedAt (profil brand),
// - PageContent.updatedAt (teks halaman, SEO per halaman),
// - AdminActivity.createdAt (setiap ubahan lewat Admin: menu, harga, cabang, promo, galeri),
// - tanggal commit git per brand & per template (src/data/content-dates.json, dibuat scripts/content-dates.mjs saat build).
import { readFileSync } from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/prisma";

type ContentDates = { brands?: Record<string, string>; templates?: Record<string, string> };

let codeDates: ContentDates | null = null;
function readCodeDates(): ContentDates {
  if (codeDates) return codeDates;
  try {
    codeDates = JSON.parse(readFileSync(path.join(process.cwd(), "src/data/content-dates.json"), "utf8"));
  } catch {
    codeDates = {};
  }
  return codeDates!;
}

export async function contentLastModified(brand: {
  id: string;
  slug: string;
  template: string;
  updatedAt: Date;
}): Promise<Date> {
  const [page, activity] = await Promise.all([
    prisma.pageContent.aggregate({ where: { brandId: brand.id }, _max: { updatedAt: true } }),
    prisma.adminActivity.aggregate({ where: { brandId: brand.id }, _max: { createdAt: true } }),
  ]);
  const code = readCodeDates();
  const candidates = [
    brand.updatedAt,
    page._max.updatedAt,
    activity._max.createdAt,
    code.brands?.[brand.slug] ? new Date(code.brands[brand.slug]) : null,
    code.templates?.[brand.template.toLowerCase()] ? new Date(code.templates[brand.template.toLowerCase()]) : null,
  ];
  const now = Date.now();
  let latest = brand.updatedAt;
  for (const d of candidates) {
    // Abaikan tanggal tak valid atau di masa depan (jam server/commit keliru).
    if (d && !Number.isNaN(d.getTime()) && d.getTime() <= now && d > latest) latest = d;
  }
  return latest;
}
