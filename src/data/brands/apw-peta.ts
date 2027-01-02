// Bingkai peta 4 cabang Ayam Panggang Wicaksono dari data OpenStreetMap.
// Dipakai scripts/peta-apw.ts (membuat SVG statis) dan GerabahMap (pin & label), jadi proyeksinya selalu sama.
export type ApwMapLabel = { text: string[]; lat: number; lng: number; angle?: number; road?: boolean };

export type ApwBranchMap = {
  slug: string;
  name: string;
  src: string;
  lat: number;
  lng: number;
  /** Setengah sisi bingkai peta, dalam meter. */
  half: number;
  labels: ApwMapLabel[];
};

export const APW_MAPS: Record<string, ApwBranchMap> = {
  Kesambi: {
    slug: "kesambi",
    name: "Kesambi",
    src: "/brands/apw/peta-kesambi.svg",
    lat: -6.731826,
    lng: 108.55016,
    half: 280,
    labels: [
      { text: ["Jl. DR. Cipto", "Mangunkusumo"], lat: -6.73055, lng: 108.55045, angle: 82, road: true },
      { text: ["Kesambi"], lat: -6.7332, lng: 108.54955 },
    ],
  },
  Sumber: {
    slug: "sumber",
    name: "Sumber",
    src: "/brands/apw/peta-sumber.svg",
    lat: -6.7585171,
    lng: 108.4922366,
    half: 320,
    labels: [
      { text: ["Jl. Pangeran Cakrabuana"], lat: -6.75892, lng: 108.49265, angle: -2, road: true },
      { text: ["Kemantren"], lat: -6.7602, lng: 108.4917 },
    ],
  },
  "Cipto 2": {
    slug: "cipto-2",
    name: "Cipto 2",
    src: "/brands/apw/peta-cipto-2.svg",
    lat: -6.7222999,
    lng: 108.5508315,
    half: 280,
    labels: [
      { text: ["Jl. DR. Cipto", "Mangunkusumo"], lat: -6.7211, lng: 108.5512, angle: 84, road: true },
      { text: ["Pekiringan"], lat: -6.7236, lng: 108.55035 },
    ],
  },
  Ciledug: {
    slug: "ciledug",
    name: "Ciledug",
    src: "/brands/apw/peta-ciledug.svg",
    lat: -6.8894375,
    lng: 108.7526875,
    half: 460,
    labels: [
      { text: ["Pintu Tol", "Ciledug"], lat: -6.8875, lng: 108.7539 },
      { text: ["Ciledug Kulon"], lat: -6.8915, lng: 108.7521 },
    ],
  },
};

/** Koordinat bumi ke posisi di viewBox 1000 x 1000 untuk bingkai cabang tertentu. */
export function apwMapPoint(map: Pick<ApwBranchMap, "lat" | "lng" | "half">, lat: number, lng: number): [number, number] {
  const east = (lng - map.lng) * 111320 * Math.cos((map.lat * Math.PI) / 180);
  const north = (lat - map.lat) * 110574;
  return [500 + (east / map.half) * 500, 500 - (north / map.half) * 500];
}
