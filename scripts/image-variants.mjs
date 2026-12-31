// Membuat salinan kecil foto brand di public/brands/... untuk srcSet, lalu menulis daftar lebar yang tersedia
// ke src/data/image-variants.json (dibaca imageSrcSet di src/lib/image.ts). Hanya foto yang tercantum di daftar itu
// yang diberi srcSet, jadi tidak ada link ke file yang belum dibuat.
// Salinan: 400 px (foto > 480 px) dan 640 px (foto >= 960 px, ukuran pas untuk HP layar padat).
// Jalankan ulang setiap kali foto di folder ini diganti/ditambah: npm run images:variants
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIRS = ["public/brands/ayam-goreng-kari/foto", "public/brands/aminoto/foto", "public/brands/apw/foto", "public/brands/apw/tiktok"];
// [lebar salinan, syarat lebar asli supaya salinan itu dibuat]
const VARIANTS = [
  [400, (w) => w > 480],
  [640, (w) => w >= 960],
];
const VARIANT_RE = new RegExp(`-(${VARIANTS.map(([w]) => w).join("|")})\\.webp$`);

const manifest = {};
for (const dir of DIRS) {
  for (const file of (await readdir(path.join(ROOT, dir))).sort()) {
    if (!file.endsWith(".webp") || VARIANT_RE.test(file)) continue;
    const src = path.join(ROOT, dir, file);
    const { width } = await sharp(src).metadata();
    if (!width) continue;
    const widths = [];
    for (const [small, wanted] of VARIANTS) {
      if (!wanted(width)) continue;
      const out = src.replace(/\.webp$/, `-${small}.webp`);
      await sharp(src).resize({ width: small }).webp({ quality: 75, alphaQuality: 90 }).toFile(out);
      widths.push(small);
    }
    if (!widths.length) continue;
    // Lebar terakhir = file asli.
    manifest[`/${dir.replace(/^public\//, "")}/${file}`] = [...widths, width];
  }
}

await writeFile(path.join(ROOT, "src/data/image-variants.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`${Object.keys(manifest).length} foto diberi salinan kecil.`);
