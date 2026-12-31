// Membuat gambar peta sekitar outlet Ayam Goreng Kari dari data OpenStreetMap (jalan, rel, gedung) dengan warna brand.
// Hasil: SVG statis di public/, jadi halaman tidak memuat peta dari pihak ketiga. Pin dan label digambar KariMap.
// Jalankan ulang hanya kalau titik outlet pindah atau data OSM di sekitarnya berubah: npm run kari:peta
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { KARI_MAP, kariMapPoint } from "../src/data/brands/ayam-goreng-kari-peta";

type Pt = { lat: number; lon: number };
type Way = { type: string; tags?: Record<string, string>; geometry?: Pt[]; members?: { role: string; geometry?: Pt[] }[] };

const { lat, lng, half } = KARI_MAP;
const around = `(around:${Math.ceil(half * 1.5)},${lat},${lng})`;
const query = `[out:json][timeout:50];(way${around}[highway];way${around}[building];way${around}[railway=rail];way${around}[leisure=park];relation${around}[building];);out tags geom;`;

async function load(): Promise<Way[]> {
  // Boleh memakai berkas unduhan: npm run kari:peta -- data.json
  if (process.argv[2]) return JSON.parse(await readFile(process.argv[2], "utf8")).elements;
  const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: query }), headers: { "User-Agent": "peta-osm/1.0" } });
  if (!res.ok) throw new Error(`Overpass menjawab ${res.status}`);
  return ((await res.json()) as { elements: Way[] }).elements;
}

const EDGE = 40; // satuan viewBox di luar bingkai yang tetap digambar supaya garis tidak putus di tepi
function toPath(points: Pt[], close: boolean): string | null {
  const p = points.map((g) => kariMapPoint(g.lat, g.lon));
  const xs = p.map(([x]) => x);
  const ys = p.map(([, y]) => y);
  if (Math.max(...xs) < -EDGE || Math.min(...xs) > 1000 + EDGE || Math.max(...ys) < -EDGE || Math.min(...ys) > 1000 + EDGE) return null;
  return "M" + p.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L") + (close ? "Z" : "");
}

const layers = { park: [] as string[], building: [] as string[], mosque: [] as string[], foot: [] as string[], small: [] as string[], mid: [] as string[], main: [] as string[], rail: [] as string[] };
const ROADS: Record<string, "main" | "mid" | "small" | "foot"> = {
  primary: "main", secondary: "main", primary_link: "mid", secondary_link: "mid", tertiary: "mid", tertiary_link: "mid",
  residential: "small", unclassified: "small", living_street: "small", service: "foot", pedestrian: "foot",
};

async function main() {
  for (const e of await load()) {
    const t = e.tags ?? {};
    const rings = e.type === "relation" ? (e.members ?? []).filter((m) => m.role === "outer").map((m) => m.geometry) : [e.geometry];
    for (const ring of rings) {
      if (!ring || ring.length < 2) continue;
      if (t.building) {
        const d = toPath(ring, true);
        if (d) (t.name === "Masjid Raya At-Taqwa" ? layers.mosque : layers.building).push(d);
      } else if (e.type === "relation") continue;
      else if (t.leisure === "park") {
        const d = toPath(ring, true);
        if (d) layers.park.push(d);
      } else if (t.railway === "rail") {
        const d = toPath(ring, false);
        if (d) layers.rail.push(d);
      } else if (t.highway && ROADS[t.highway] && t.area !== "yes") {
        const d = toPath(ring, false);
        if (d) layers[ROADS[t.highway]].push(d);
      }
    }
  }
  const line = (d: string[], color: string, width: number, extra = "") => `<path d="${d.join("")}" stroke="${color}" stroke-width="${width}"${extra}/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><!-- Data peta © kontributor OpenStreetMap, ODbL: https://www.openstreetmap.org/copyright -->
<path fill="#f1e6d8" d="M0 0h1000v1000H0z"/>
<path fill="#f6d9c6" d="${layers.park.join("")}"/>
<path fill="#e4d4c0" d="${layers.building.join("")}"/>
<path fill="#eda37f" d="${layers.mosque.join("")}"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
${line(layers.foot, "#faf7f2", 5)}
${line(layers.small, "#faf7f2", 11)}
${line(layers.mid, "#fff", 22)}
${line(layers.main, "#e2cbb2", 40)}
${line(layers.main, "#fff", 33)}
${line(layers.rail, "#a08e80", 5)}
${line(layers.rail, "#f1e6d8", 2.5, ' stroke-dasharray="12 12" stroke-linecap="butt"')}
</g></svg>
`;
  await writeFile(path.resolve(import.meta.dirname, "../public", `.${KARI_MAP.src}`), svg);
  console.log(`${KARI_MAP.src}: ${(svg.length / 1024).toFixed(0)} KB, ${Object.entries(layers).map(([k, v]) => `${k} ${v.length}`).join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
