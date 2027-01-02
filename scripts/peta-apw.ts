// Membuat gambar peta 4 cabang Ayam Panggang Wicaksono dari data OpenStreetMap (jalan, gedung, rel, sungai, taman)
// dengan palet resmi Feed IG "Bara & Asap" (Arang Gelap #120C0A/#1C1411 + Oranye Bara #E5734D).
// Hasil: 4 SVG statis di public/brands/apw/peta-*.svg — cepat, tanpa beban peta pihak ketiga saat render halaman.
// Jalankan ulang hanya kalau titik cabang pindah: npm run apw:peta
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { APW_MAPS, apwMapPoint, type ApwBranchMap } from "../src/data/brands/apw-peta";

type Pt = { lat: number; lon: number };
type Way = { type: string; tags?: Record<string, string>; geometry?: Pt[]; members?: { role: string; geometry?: Pt[] }[] };

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

async function fetchOverpass(lat: number, lng: number, half: number): Promise<Way[]> {
  const around = `(around:${Math.ceil(half * 1.55)},${lat},${lng})`;
  const query = `[out:json][timeout:50];(way${around}[highway];way${around}[building];way${around}[railway=rail];way${around}[leisure=park];way${around}[waterway];relation${around}[building];);out tags geom;`;
  let lastErr: unknown;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: new URLSearchParams({ data: query }),
        headers: { "User-Agent": "nobitos-peta-osm/1.0" },
      });
      if (!res.ok) throw new Error(`${endpoint} HTTP ${res.status}`);
      const json = (await res.json()) as { elements?: Way[] };
      if (json.elements) return json.elements;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error("Overpass gagal");
}

const EDGE = 45;
const ROADS: Record<string, "toll" | "main" | "mid" | "small" | "foot"> = {
  motorway: "toll",
  motorway_link: "toll",
  trunk: "main",
  trunk_link: "main",
  primary: "main",
  secondary: "main",
  primary_link: "mid",
  secondary_link: "mid",
  tertiary: "mid",
  tertiary_link: "mid",
  residential: "small",
  unclassified: "small",
  living_street: "small",
  service: "foot",
  pedestrian: "foot",
  path: "foot",
};

function toPath(map: ApwBranchMap, points: Pt[], close: boolean): string | null {
  const p = points.map((g) => apwMapPoint(map, g.lat, g.lon));
  const xs = p.map(([x]) => x);
  const ys = p.map(([, y]) => y);
  if (Math.max(...xs) < -EDGE || Math.min(...xs) > 1000 + EDGE || Math.max(...ys) < -EDGE || Math.min(...ys) > 1000 + EDGE) return null;
  return "M" + p.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L") + (close ? "Z" : "");
}

async function buildBranchMap(map: ApwBranchMap) {
  const elements = await fetchOverpass(map.lat, map.lng, map.half);
  const layers = {
    park: [] as string[],
    water: [] as string[],
    building: [] as string[],
    foot: [] as string[],
    small: [] as string[],
    mid: [] as string[],
    main: [] as string[],
    toll: [] as string[],
    rail: [] as string[],
  };
  const namedRoads = new Set<string>();

  for (const e of elements) {
    const t = e.tags ?? {};
    const rings = e.type === "relation" ? (e.members ?? []).filter((m) => m.role === "outer").map((m) => m.geometry) : [e.geometry];
    for (const ring of rings) {
      if (!ring || ring.length < 2) continue;
      if (t.building) {
        const d = toPath(map, ring, true);
        if (d) layers.building.push(d);
      } else if (e.type === "relation") {
        continue;
      } else if (t.leisure === "park") {
        const d = toPath(map, ring, true);
        if (d) layers.park.push(d);
      } else if (t.waterway) {
        const d = toPath(map, ring, false);
        if (d) layers.water.push(d);
      } else if (t.railway === "rail") {
        const d = toPath(map, ring, false);
        if (d) layers.rail.push(d);
      } else if (t.highway && ROADS[t.highway] && t.area !== "yes") {
        const d = toPath(map, ring, false);
        if (d) {
          layers[ROADS[t.highway]].push(d);
          if (t.name && (ROADS[t.highway] === "main" || ROADS[t.highway] === "toll" || ROADS[t.highway] === "mid")) {
            namedRoads.add(t.name);
          }
        }
      }
    }
  }

  const line = (d: string[], color: string, width: number, extra = "") =>
    d.length ? `<path d="${d.join("")}" stroke="${color}" stroke-width="${width}"${extra}/>` : "";

  // Palet Peta Gelap "Bara & Asap": arang gelap (#150F0D), gedung (#211714), jalan hangat, jalan utama tegas
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><!-- Data peta © kontributor OpenStreetMap, ODbL: https://www.openstreetmap.org/copyright -->
<path fill="#150f0d" d="M0 0h1000v1000H0z"/>
${layers.park.length ? `<path fill="#1e1713" d="${layers.park.join("")}"/>` : ""}
${layers.building.length ? `<path fill="#221814" stroke="#2a1e19" stroke-width="1" d="${layers.building.join("")}"/>` : ""}
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
${line(layers.water, "#1e2224", 16)}
${line(layers.foot, "#2a1f1a", 5)}
${line(layers.small, "#31241e", 11)}
${line(layers.mid, "#423027", 20)}
${line(layers.main, "#120c0a", 38)}
${line(layers.main, "#5c4034", 31)}
${line(layers.toll, "#120c0a", 44)}
${line(layers.toll, "#7c4936", 35)}
${line(layers.rail, "#6b554b", 5)}
${line(layers.rail, "#150f0d", 2.5, ' stroke-dasharray="12 12" stroke-linecap="butt"')}
</g></svg>
`;

  const outFile = path.resolve(import.meta.dirname, "../public", `.${map.src}`);
  await writeFile(outFile, svg);
  console.log(
    `✔ ${map.name} -> ${map.src} (${(svg.length / 1024).toFixed(1)} KB | bldg:${layers.building.length} main:${layers.main.length} toll:${layers.toll.length} mid:${layers.mid.length} small:${layers.small.length} | jalan: ${[...namedRoads].slice(0, 4).join(", ") || "-"})`
  );
}

async function main() {
  const list = Object.values(APW_MAPS);
  for (let i = 0; i < list.length; i++) {
    await buildBranchMap(list[i]);
    if (i < list.length - 1) await new Promise((r) => setTimeout(r, 1500));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
