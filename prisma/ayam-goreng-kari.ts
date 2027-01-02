// Buat brand Ayam Goreng Kari Pedas Pak Joko: profil, menu final (14 Des 2026), cabang Kartini, jam buka.
// Hanya MEMBUAT brand baru sebagai draf (isPublished=false). Kalau brand sudah ada, skrip berhenti tanpa mengubah apa pun,
// jadi hasil edit di Admin tidak pernah tertimpa. Domain dibuat berstatus PENDING; aktifkan di Admin > Domain setelah SSL terpasang.
//   npm run kari:buat                  (DB lokal)
//   npm run kari:buat -- --izinkan-vps (VPS, setelah backup DB dan `prisma migrate deploy`)
import { PrismaClient } from "@prisma/client";
import { KARI_BRANCHES } from "../src/data/brands/ayam-goreng-kari";

const prisma = new PrismaClient();
const SLUG = "ayam-goreng-kari";
const DOMAIN = "ayamgorengkaripakjoko.web.id";

const BRAND = {
  slug: SLUG,
  name: "Ayam Goreng Kari Pak Joko", // sama dengan profil Google; "Pedas" hanya di logo
  tagline: "Ayam goreng garing disiram kuah kari pedas",
  colorPrimary: "#D94309",
  colorSecondary: "#FAF7F2",
  colorAccent: "#0D4F1C",
  fontHeading: "SF Pro (Apple)",
  fontBody: "SF Pro (Apple)",
  template: "KARI" as const,
  logoUrl: "/brands/ayam-goreng-kari/foto/logo-horizontal.webp",
  faviconUrl: "/brands/ayam-goreng-kari/favicon.png",
  instagramUrl: "https://www.instagram.com/ayamgorengkari.pakjoko/",
  tiktokUrl: "https://www.tiktok.com/@ayamgorengkari.pakjoko",
  servesCuisine: ["Ayam Goreng Kari", "Bebek Goreng"],
  isPublished: false,
};

type Item = { name: string; price: number; description?: string; imageUrl?: string; isFeatured?: boolean };
const MENU: { name: string; items: Item[] }[] = [
  {
    name: "Kuah Kari Pedas",
    items: [
      { name: "Ayam Goreng Kuah Kari", price: 25000, isFeatured: true, description: "Ayam goreng garing disiram kuah kari pedas.", imageUrl: "/brands/ayam-goreng-kari/foto/piring-kari.webp" },
      { name: "Bebek Goreng Kuah Kari", price: 35000, isFeatured: true, description: "Bebek goreng garing disiram kuah kari pedas." },
    ],
  },
  {
    name: "Menu Goreng",
    items: [
      { name: "Ayam Goreng Pak Joko", price: 20000, isFeatured: true },
      { name: "Bebek Goreng", price: 30000 },
      { name: "Lele Goreng", price: 17000 },
    ],
  },
  {
    name: "Tambahan",
    items: [
      { name: "Nasi Putih", price: 5000 },
      { name: "Ekstra Kuah Kari", price: 5000 },
      { name: "Ekstra Bawang Goreng", price: 5000 },
      { name: "Sambal", price: 5000 },
      { name: "Sate Kulit", price: 6000 },
      { name: "Sate Usus", price: 6000 },
      { name: "Tahu Goreng", price: 2000 },
      { name: "Tempe Goreng", price: 2000 },
    ],
  },
  {
    name: "Minuman",
    items: [
      { name: "Teh Tawar Panas", price: 2000 },
      { name: "Es Teh Tawar", price: 3000 },
      { name: "Air Mineral", price: 5000 },
      { name: "Es Teh Manis", price: 5000 },
      { name: "Es Teh Kampul", price: 8000 },
      { name: "Es Campolai Susu", price: 9000 },
      { name: "Es Jeruk", price: 10000 },
      { name: "Jeruk Panas", price: 10000 },
    ],
  },
];

async function main() {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "");
  if (!local && !process.argv.includes("--izinkan-vps")) {
    throw new Error("DATABASE_URL bukan lokal. Jalankan dengan --izinkan-vps setelah backup DB.");
  }
  if (await prisma.brand.findUnique({ where: { slug: SLUG }, select: { id: true } })) {
    console.log(`Brand ${SLUG} sudah ada. Tidak ada yang diubah.`);
    return;
  }

  await prisma.$transaction(async (tx) => {
    const { id: brandId } = await tx.brand.create({ data: { ...BRAND, domains: { create: { hostname: DOMAIN, isPrimary: true } } } });
    for (const [order, c] of MENU.entries()) {
      await tx.menuCategory.create({
        data: { brandId, name: c.name, order, items: { create: c.items.map((item, i) => ({ ...item, brandId, order: i })) } },
      });
    }
    for (const [order, { hours, ...b }] of KARI_BRANCHES.entries()) {
      await tx.branch.create({ data: { brandId, ...b, order, hours: { create: hours } } });
    }
  });
  console.log(`✔ ${BRAND.name} dibuat (draf): ${MENU.length} kategori, ${MENU.flatMap((c) => c.items).length} menu, ${KARI_BRANCHES.length} cabang.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
