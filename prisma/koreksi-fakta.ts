// Samakan isi DB empat brand dengan fakta terbaru (31 Des 2026), tanpa seed ulang.
// Seed (aminoto:seed, apw:seed, bolu:sync) menimpa menu, halaman, promo & album hasil edit Admin; skrip ini tidak.
//
// Yang dikoreksi:
//   - Aminoto: alamat, titik peta & WhatsApp Cipto (pindah ke No.93); keterangan "bisa dibakar" di menu; jenis masakan.
//   - Bakmi Pak Joko: jam Kartini 16.00–23.00 (Rabu libur).
//   - APW: cabang Cipto 2 & Ciledug dibuat kalau belum ada; deskripsi Google Beranda jadi 4 cabang.
//   - Bolu Sunyaragi: "khas Cirebon" di profil & jenis masakan; patokan di alamat Kedawung.
//
// Aturan aman: satu nilai hanya diganti kalau isinya masih persis nilai lama. Kalau sudah diubah di Admin, nilai itu
// dilewati dan dilaporkan. Semua perubahan dalam satu transaksi. Idempoten: dijalankan lagi tidak mengubah apa pun.
//
//   npm run koreksi:fakta                                (hanya menampilkan rencana, tidak menulis)
//   npm run koreksi:fakta -- --jalankan                  (tulis ke DB lokal)
//   npm run koreksi:fakta -- --izinkan-vps               (rencana di VPS)
//   npm run koreksi:fakta -- --izinkan-vps --jalankan    (tulis ke VPS, setelah backup DB)
import { PrismaClient, type Prisma } from "@prisma/client";
import { AMINOTO_BRANCHES } from "../src/data/brands/aminoto";
import { APW_BRANCHES } from "../src/data/brands/apw";
import { BAKMI_PAK_JOKO } from "../src/data/brands/bakmi-pak-joko";
import { AMINOTO_BRAND, AMINOTO_MENU, AMINOTO_SLUG } from "./aminoto";
import { APW_SLUG } from "./apw";

const prisma = new PrismaClient();
type Tx = Prisma.TransactionClient;

const WRITE = process.argv.includes("--jalankan");
let changes = 0;
let skipped = 0;

const show = (v: unknown) => (v == null ? "(kosong)" : typeof v === "string" ? v : JSON.stringify(v));
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** true kalau nilai masih nilai lama dan perlu diganti. Nilai lain (hasil edit Admin) dilaporkan lalu dilewati. */
function needsChange(label: string, current: unknown, old: unknown, next: unknown): boolean {
  if (same(current, next)) {
    console.log(`= ${label}: sudah benar`);
    return false;
  }
  if (!same(current, old)) {
    skipped++;
    console.warn(`! ${label}: DILEWATI, isinya bukan nilai lama yang dikenal\n    sekarang: ${show(current)}\n    usulan:   ${show(next)}`);
    return false;
  }
  changes++;
  console.log(`✔ ${label}\n    lama: ${show(current)}\n    baru: ${show(next)}`);
  return true;
}

function missing(label: string) {
  skipped++;
  console.warn(`! ${label}: tidak ada di DB, dilewati`);
}

async function brandOf(tx: Tx, slug: string) {
  return tx.brand.findUniqueOrThrow({ where: { slug }, select: { id: true, servesCuisine: true } });
}

async function koreksiAminoto(tx: Tx) {
  console.log("\n== Pecel Lele Aminoto");
  const brand = await brandOf(tx, AMINOTO_SLUG);

  const cipto = AMINOTO_BRANCHES.find((b) => b.name === "Cipto")!;
  const row = await tx.branch.findFirst({ where: { brandId: brand.id, name: "Cipto" } });
  if (!row) missing("Cabang Cipto");
  else {
    const data: Prisma.BranchUpdateInput = {};
    if (needsChange("Cipto, alamat", row.address, "Jl. DR. Cipto Mangunkusumo No.199, Pekiringan, Kec. Kesambi, Kota Cirebon 45132", cipto.address)) data.address = cipto.address;
    if (needsChange("Cipto, WhatsApp", row.whatsapp, "0858-7146-6254", cipto.whatsapp)) data.whatsapp = cipto.whatsapp;
    if (needsChange("Cipto, titik peta", [row.lat, row.lng], [-6.7228936, 108.5501909], [cipto.lat, cipto.lng])) {
      data.lat = cipto.lat;
      data.lng = cipto.lng;
    }
    if (Object.keys(data).length) await tx.branch.update({ where: { id: row.id }, data });
  }

  const BAKAR = "Bisa dibakar +Rp2.000";
  const OLD_PORTION: Record<string, string> = {
    "Ayam Negri": `per porsi · ${BAKAR}`,
    "Ayam Kampung": `per porsi · ${BAKAR}`,
    Bebek: `per porsi · ${BAKAR}`,
    Nila: BAKAR,
    Gurame: BAKAR,
  };
  const menu = AMINOTO_MENU.flatMap((c) => c.items);
  for (const [name, oldPortion] of Object.entries(OLD_PORTION)) {
    const item = await tx.menuItem.findFirst({ where: { brandId: brand.id, name } });
    if (!item) {
      missing(`Menu ${name}`);
      continue;
    }
    const next = menu.find((m) => m.name === name)!;
    const portion = next.portion ?? null;
    if (needsChange(`Menu ${name}, porsi`, item.portion, oldPortion, portion)) await tx.menuItem.update({ where: { id: item.id }, data: { portion } });
    if (name !== "Ayam Negri") continue;
    const description = next.description ?? null;
    if (needsChange(`Menu ${name}, deskripsi`, item.description, "Ayam per porsi, digoreng atau dibakar di atas bara, lengkap dengan sambal dadak.", description))
      await tx.menuItem.update({ where: { id: item.id }, data: { description } });
  }

  if (needsChange("Jenis masakan", brand.servesCuisine, ["Pecel Lele", "Ikan Bakar"], AMINOTO_BRAND.servesCuisine))
    await tx.brand.update({ where: { id: brand.id }, data: { servesCuisine: AMINOTO_BRAND.servesCuisine } });
}

async function koreksiBakmi(tx: Tx) {
  console.log("\n== Bakmi Jowo Anglo Pak Joko");
  const brand = await brandOf(tx, "bakmi-pak-joko");
  const kartini = BAKMI_PAK_JOKO.branches.find((b) => b.slug === "kartini")!;
  const row = await tx.branch.findFirst({ where: { brandId: brand.id, name: kartini.name }, include: { hours: true } });
  if (!row) return missing("Cabang Kartini");

  if (needsChange("Kartini, teks jam", row.openHours, "16.00 – 23.30, Rabu libur", kartini.hours))
    await tx.branch.update({ where: { id: row.id }, data: { openHours: kartini.hours } });

  for (const h of row.hours.filter((h) => !h.isClosed).sort((a, b) => a.dayOfWeek - b.dayOfWeek)) {
    const next = kartini.openingHours.find((n) => n.dayOfWeek === h.dayOfWeek)!;
    if (needsChange(`Kartini, jam hari ke-${h.dayOfWeek}`, [h.opens, h.closes], ["16:00", "23:30"], [next.opens, next.closes]))
      await tx.branchHours.update({ where: { id: h.id }, data: { opens: next.opens, closes: next.closes } });
  }
}

async function koreksiApw(tx: Tx) {
  console.log("\n== Ayam Panggang Wicaksono");
  const brand = await brandOf(tx, APW_SLUG);
  for (const [order, b] of APW_BRANCHES.entries()) {
    if (await tx.branch.findFirst({ where: { brandId: brand.id, name: b.name }, select: { id: true } })) {
      console.log(`= Cabang ${b.name}: sudah ada, tidak diubah`);
      continue;
    }
    const { slug: _slug, area: _area, hours, ...fields } = b;
    changes++;
    console.log(`✔ Cabang ${b.name} dibuat\n    ${b.address}\n    ${b.openHours}`);
    await tx.branch.create({ data: { brandId: brand.id, ...fields, phone: null, order, hours: { create: hours } } });
  }

  const where = { brandId_pageKey_sectionKey: { brandId: brand.id, pageKey: "seo", sectionKey: "halaman" } };
  const seo = await tx.pageContent.findUnique({ where });
  const data = seo?.data as Record<string, { title?: string; description?: string }> | undefined;
  if (!data?.["/"]) return missing("Deskripsi Google Beranda");
  const next = "Ayam panggang tungku gerabah & bebek panggang di Cirebon. 4 cabang: Kesambi, Sumber, Cipto 2, dan Ciledug. Lihat menu, harga, jam buka & lokasi.";
  const old = "Ayam panggang tungku gerabah & bebek panggang di Cirebon. 2 cabang: Kesambi dan Sumber. Lihat menu, harga, jam buka & lokasi.";
  if (needsChange("Deskripsi Google Beranda", data["/"].description, old, next))
    await tx.pageContent.update({ where, data: { data: { ...data, "/": { ...data["/"], description: next } } } });
}

async function koreksiBolu(tx: Tx) {
  console.log("\n== Bolu Sunyaragi");
  const brand = await brandOf(tx, "bolu-sunyaragi");

  const cuisine = ["Bolu Gulung", "Kue & Roti", "Oleh-oleh dari Cirebon"];
  if (needsChange("Jenis masakan", brand.servesCuisine, ["Bolu Gulung", "Kue & Roti", "Oleh-oleh Khas Cirebon"], cuisine))
    await tx.brand.update({ where: { id: brand.id }, data: { servesCuisine: cuisine } });

  // Alamat & teks profil di kode: BOLU_BRANCHES & BOLU_STORY (prisma/bolu-sunyaragi.ts). Tidak diimpor karena file itu
  // langsung menjalankan main() sendiri.
  const kedawung = await tx.branch.findFirst({ where: { brandId: brand.id, name: "Kedawung" } });
  const address = "Jl. Raya Kedawung (samping Alfamart gapura Kemlaka), Kemlakagede, Kec. Tengah Tani, Kabupaten Cirebon 45153";
  if (!kedawung) missing("Cabang Kedawung");
  else if (needsChange("Kedawung, alamat", kedawung.address, "Jl. Raya Kedawung, Kemlakagede, Kec. Tengah Tani, Kabupaten Cirebon 45153", address))
    await tx.branch.update({ where: { id: kedawung.id }, data: { address } });

  const where = { brandId_pageKey_sectionKey: { brandId: brand.id, pageKey: "story", sectionKey: "profile" } };
  const profile = await tx.pageContent.findUnique({ where });
  const data = profile?.data as Prisma.JsonObject | undefined;
  if (typeof data?.body !== "string") return missing("Cerita, profil");
  // Hanya frasanya yang diganti, sisa paragraf (mungkin sudah diedit Admin) tetap.
  const body = data.body.replace("toko kue khas Cirebon", "toko kue dari Cirebon");
  if (needsChange("Cerita, profil", data.body, data.body, body)) await tx.pageContent.update({ where, data: { data: { ...data, body } } });
}

class DryRun extends Error {}

async function main() {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "");
  if (!local && !process.argv.includes("--izinkan-vps")) {
    throw new Error("DATABASE_URL bukan lokal. Tambahkan --izinkan-vps (backup DB dulu sebelum memakai --jalankan).");
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        await koreksiAminoto(tx);
        await koreksiBakmi(tx);
        await koreksiApw(tx);
        await koreksiBolu(tx);
        // Tanpa --jalankan: semua langkah dicoba lalu dibatalkan, jadi rencana yang tampil sama dengan hasil aslinya.
        if (!WRITE) throw new DryRun();
      },
      { timeout: 30_000 },
    );
  } catch (e) {
    if (!(e instanceof DryRun)) throw e;
  }
  console.log(`\n${WRITE ? "Ditulis" : "Rencana (belum ditulis, tambahkan --jalankan)"}: ${changes} perubahan, ${skipped} dilewati.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
