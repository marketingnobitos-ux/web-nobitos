// Menyiapkan foto asli APW (RAW kamera & feed IG) untuk template GERABAH: dipotong, diredupkan, dan dihangatkan supaya
// menyatu dengan tone "Bara & Asap" (#120C0A, #1C1411, #E5734D). Bentuk makanan tidak diubah.
// Sumber ada di hub, di luar repo. Jalankan ulang hanya kalau foto sumbernya diganti:
//   npm run apw:foto && npm run images:variants
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const HUB = path.resolve(ROOT, "../..");
const CINE = path.join(HUB, "1 Brand/Ayam Panggang Wicaksono/4 Proyek/APW Cinematic/public/img");
const FEED = path.join(HUB, "3 Mesin/Feed IG/brands/wicaksono/feed");
const OUT = path.join(ROOT, "public/brands/apw/foto");

/**
 * crop = [kiri, atas, lebar, tinggi] di foto sumber; top/bottom = pekatnya bayangan arang di tepi (0–1);
 * haze = foto kelabu karena asap atau lampu neon: kontras dinaikkan dan warna dibuat lebih hangat.
 */
const PHOTOS = [
  { out: "ayam-dekat", src: `${CINE}/f_ayam.jpg`, crop: [0, 0, 1296, 1660], width: 1200, light: 0.94, sat: 0.95, top: 0.25, bottom: 0.35 },
  { out: "deret-tungku", src: `${CINE}/f_gerabah.jpg`, crop: [0, 930, 1296, 860], width: 1296, light: 0.84, sat: 0.84, top: 0.1, bottom: 0.45 },
  { out: "langkah-bumbu", src: path.join(ROOT, "public/brands/apw/tiktok/bumbu-meresap.webp"), crop: [60, 0, 370, 462], width: 740, light: 0.9, sat: 0.95, top: 0.1, bottom: 0.25, sharpen: true },
  { out: "langkah-tungku", src: `${FEED}/2026-10-27/cover.jpg`, crop: [70, 360, 1030, 1287], width: 960, light: 0.84, sat: 0.95, top: 0.62, bottom: 0.3, haze: true },
  { out: "langkah-angkat", src: `${FEED}/2026-11-03/foto-3.jpg`, crop: [0, 420, 870, 1087], width: 870, light: 0.84, sat: 0.9, top: 0.5, bottom: 0.2, haze: true },
  { out: "asap-tungku-dekat", src: `${FEED}/bara-asap/foto-3.jpg`, crop: [0, 330, 1170, 936], width: 1170, light: 0.84, sat: 0.95, top: 0.45, bottom: 0.25, haze: true },
  { out: "piring-di-tangan", src: `${FEED}/bara-asap/cover.jpg`, crop: [0, 160, 1170, 936], width: 1170, light: 0.9, sat: 0.98, top: 0.3, bottom: 0.35 },
  { out: "suasana-malam", src: `${FEED}/2026-10-27/foto-5.jpg`, crop: [0, 400, 1170, 680], width: 1170, light: 0.84, sat: 0.82, top: 0.35, bottom: 0.45, haze: true },
];

for (const p of PHOTOS) {
  const [left, top, w, h] = p.crop;
  const width = p.width;
  const height = Math.round((h / w) * width);
  const shade = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs>
      <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#120c0a" stop-opacity="${p.top}"/><stop offset=".38" stop-color="#120c0a" stop-opacity="0"/>
        <stop offset=".62" stop-color="#120c0a" stop-opacity="0"/><stop offset="1" stop-color="#120c0a" stop-opacity="${p.bottom}"/>
      </linearGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`,
  );
  const warm = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#e5734d" fill-opacity=".14"/></svg>`);
  let img = sharp(p.src).rotate().extract({ left, top, width: w, height: h }).resize({ width, height, kernel: "lanczos3" }).modulate({ brightness: p.light, saturation: p.sat });
  if (p.sharpen) img = img.sharpen({ sigma: 1.1 });
  if (p.haze) img = img.linear([1.26, 1.14, 1.02], [-22, -24, -24]);
  await img
    .composite([{ input: warm, blend: "soft-light" }, { input: shade }])
    .webp({ quality: 80 })
    .toFile(path.join(OUT, `${p.out}.webp`));
  console.log(`${p.out}.webp ${width}x${height}`);
}
