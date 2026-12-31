import { NextResponse, type NextRequest } from "next/server";
import { listAccessibleBrands, requireAdmin } from "@/lib/admin";
import { daysOf, getContactTargets, getDailyByBrand, parseRange } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/** Sel CSV aman: kutip bila perlu, dan awalan rumus (= + - @) tidak dijalankan Excel. */
function cell(value: string | number): string {
  if (typeof value === "number") return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

// Unduh laporan harian per brand (CSV, pemisah titik koma; baris "sep=;" membuat Excel langsung membagi kolom).
export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  const params = req.nextUrl.searchParams;
  const range = parseRange(params.get("from"), params.get("to"));
  const accessible = await listAccessibleBrands(admin);
  const selected = accessible.find((b) => b.id === params.get("brand"));
  const brands = selected ? [selected] : accessible;
  const ids = brands.map((b) => b.id);

  const rows = await getDailyByBrand(ids, range, await getContactTargets(ids));
  const byKey = new Map(rows.map((r) => [`${r.day}/${r.brandId}`, r]));
  const lines: (string | number)[][] = [["Tanggal", "Brand", "Pengunjung", "Menghubungi cabang (orang)", "Halaman dibuka", "Semua klik"]];
  for (const day of daysOf(range)) {
    for (const b of brands) {
      const r = byKey.get(`${day}/${b.id}`);
      lines.push([day, b.name, r?.visitors ?? 0, r?.contacts ?? 0, r?.pageviews ?? 0, r?.clicks ?? 0]);
    }
  }
  const body = `sep=;\r\n${lines.map((l) => l.map(cell).join(";")).join("\r\n")}\r\n`;
  const name = `laporan-web-${selected ? selected.slug : "semua-brand"}-${range.from}-sampai-${range.to}.csv`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
