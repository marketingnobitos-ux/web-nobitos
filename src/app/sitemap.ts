// /sitemap.xml per domain (ROADMAP F0.3), dari halaman yang benar-benar dipakai template brand.
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { brandFromHost, siteOrigin } from "@/lib/seo";
import { contentLastModified } from "@/lib/content-dates";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const brand = await brandFromHost();
  if (!brand) return [];

  const origin = await siteOrigin(brand.id);
  const url = (path: string) => new URL(path, origin).toString();
  // ANGLO, TUNGKU, DADAK, GERABAH & KARI tidak punya halaman galeri & detail menu (keduanya redirect), jadi tidak dicantumkan.
  const anglo = brand.template === "ANGLO" || brand.template === "TUNGKU" || brand.template === "DADAK" || brand.template === "GERABAH" || brand.template === "KARI";

  // Detail menu /menu/<id> sengaja tidak dicantumkan: halaman itu noindex (audit F6.14).
  const photoCount = anglo ? 0 : await prisma.galleryPhoto.count({ where: { album: { brandId: brand.id } } });

  // Paling baru dari profil brand, teks halaman, ubahan Admin, dan commit kode brand/template (bukan Brand.updatedAt saja).
  const lastModified = await contentLastModified(brand);
  return [
    { url: url("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: url("/menu"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: url("/cabang"), lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: url("/cerita"), lastModified, changeFrequency: "monthly", priority: 0.6 },
    ...(photoCount > 0 ? [{ url: url("/galeri"), lastModified, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
  ];
}
