// Bingkai peta outlet Ayam Goreng Kari. Dipakai scripts/peta-kari.ts (membuat gambar) dan KariMap (pin & label),
// jadi keduanya selalu memakai proyeksi yang sama.
export const KARI_MAP = {
  src: "/brands/ayam-goreng-kari/peta-kartini.svg",
  // Titik tengah bingkai: sedikit di tenggara outlet supaya Jl. Kartini dan Alun-Alun Kejaksan ikut terlihat.
  lat: -6.70985,
  lng: 108.5586,
  /** Setengah sisi bingkai, dalam meter. */
  half: 210,
};

/** Koordinat bumi ke posisi di viewBox 1000 x 1000. */
export function kariMapPoint(lat: number, lng: number): [number, number] {
  const east = (lng - KARI_MAP.lng) * 111320 * Math.cos((KARI_MAP.lat * Math.PI) / 180);
  const north = (lat - KARI_MAP.lat) * 110574;
  return [500 + (east / KARI_MAP.half) * 500, 500 - (north / KARI_MAP.half) * 500];
}

/** Label tempat & jalan. `angle` mengikuti arah jalannya; `road` = nama jalan (huruf lebih kecil). */
export const KARI_MAP_LABELS: { text: string[]; lat: number; lng: number; angle?: number; road?: boolean }[] = [
  { text: ["Masjid", "At\u2011Taqwa"], lat: -6.70998, lng: 108.55871 },
  { text: ["Alun\u2011Alun", "Kejaksan"], lat: -6.70974, lng: 108.55949 },
  { text: ["Jl. RA Kartini"], lat: -6.71053, lng: 108.55822, angle: -13, road: true },
  { text: ["Jl. Siliwangi"], lat: -6.7088, lng: 108.55953, angle: 62, road: true },
];
