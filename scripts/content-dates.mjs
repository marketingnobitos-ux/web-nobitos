// Tanggal terakhir isi tiap brand berubah lewat kode (data brand, foto, skrip cabang/menu, template), diambil dari
// git saat build lalu ditulis ke src/data/content-dates.json (tidak di-commit). Dipakai lastmod di /sitemap.xml
// (src/lib/content-dates.ts), karena menu & cabang yang diisi lewat skrip prisma/* tidak mengubah Brand.updatedAt.
// Dijalankan otomatis oleh `npm run build`. Tanpa git (atau gagal), file berisi objek kosong dan sitemap memakai data DB saja.
import { execFileSync } from "node:child_process";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "src/data/content-dates.json");

/** Tanggal commit terakhir (ISO) yang menyentuh salah satu path, atau null. */
function lastCommit(paths) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...paths], { cwd: ROOT, encoding: "utf8" });
    return out.trim() || null;
  } catch {
    return null;
  }
}

const result = { brands: {}, templates: {} };

// Brand = folder di public/brands (nama folder = slug brand).
for (const slug of await readdir(path.join(ROOT, "public/brands")).catch(() => [])) {
  const date = lastCommit([
    `public/brands/${slug}`,
    `src/data/brands/${slug}.ts`,
    `src/data/brands/${slug}-*.ts`,
    `prisma/${slug}.ts`,
    `prisma/${slug}-*.ts`,
    `prisma/seed-${slug}.ts`,
  ].map((p) => `:(glob)${p}`));
  if (date) result.brands[slug] = date;
}

// Template = folder di src/components/templates (nama folder = Brand.template huruf kecil).
for (const name of await readdir(path.join(ROOT, "src/components/templates")).catch(() => [])) {
  const date = lastCommit([`src/components/templates/${name}`]);
  if (date) result.templates[name] = date;
}

await writeFile(OUT, JSON.stringify(result, null, 2) + "\n");
console.log(`content-dates: ${Object.keys(result.brands).length} brand, ${Object.keys(result.templates).length} template.`);
