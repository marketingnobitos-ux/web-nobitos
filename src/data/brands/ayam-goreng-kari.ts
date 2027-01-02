// Konten Ayam Goreng Kari Pedas Pak Joko (template KARI), ditulis di kode.
// Sumber fakta: hub `1 Brand/Ayam Goreng Kari/1 Identitas/Fakta Brand.md` + caption feed yang sudah disetujui.
// Web ini etalase: pesan langsung di outlet, belum ada pesan antar maupun nomor WhatsApp (Fran, 25 Des 2026).
// Foto: sumber kamera Fran (Drive "ayam-kari/2026-12-31_foto"); 4 potongan sajian berlatar transparan dirapikan dengan subagen gambar.
import { DAY, weeklyHours } from "@/lib/hours";

export type KariPhoto = { src: string; alt: string; width: number; height: number };

const DIR = "/brands/ayam-goreng-kari/foto";

export const KARI_PHOTOS = {
  // IMG_1062, lurus dari atas (piring utuh, dirapikan ulang dengan potongan transparan bersih).
  piring: { src: `${DIR}/piring-kari.webp`, alt: "Sepiring ayam goreng dalam kuah kari kuning dengan taburan bawang goreng, dilihat dari atas", width: 1200, height: 1200 },
  // IMG_1062.
  sambal: { src: `${DIR}/mangkok-sambal.webp`, alt: "Semangkuk kecil sambal merah", width: 480, height: 480 },
  bawang: { src: `${DIR}/mangkok-bawang.webp`, alt: "Semangkuk kecil bawang goreng", width: 480, height: 480 },
  // IMG_1052 (piring putih beralas daun pisang, tanpa sendok-garpu).
  nasi: { src: `${DIR}/nasi-daun.webp`, alt: "Sepiring nasi putih bertabur bawang goreng di atas daun pisang", width: 720, height: 720 },
  kariNasi: { src: `${DIR}/kari-nasi.webp`, alt: "Ayam goreng kuah kari, sambal, dan nasi putih di atas daun pisang", width: 1200, height: 1500 },
  // IMG_1063 (dekat) & IMG_1088.
  kuahDekat: { src: `${DIR}/kuah-dekat.webp`, alt: "Ayam goreng berkulit kecokelatan terendam kuah kari kuning, dilihat dari dekat", width: 1600, height: 1552 },
  nampan: { src: `${DIR}/nampan-lengkap.webp`, alt: "Nampan berisi ayam goreng kuah kari, nasi putih, sambal, dan bawang goreng", width: 1200, height: 1800 },
  logo: { src: `${DIR}/logo-horizontal.webp`, alt: "Ayam Goreng Kari Pedas Pak Joko", width: 438, height: 160 },
} satisfies Record<string, KariPhoto>;

/** Menu yang ditambahkan tiap blok KARI.steps; harganya dibaca dari DB lewat nama ini. */
export const KARI_STEP_ITEMS = ["Nasi Putih", "Sambal", "Ekstra Bawang Goreng"];

/** Kategori lauk yang tampil di Beranda; menu lengkap ada di /menu. Kategori pertama jadi blok oranye di /menu. */
export const KARI_MAIN_CATEGORIES = ["Kuah Kari Pedas", "Menu Goreng"];

/**
 * Gaya judul sama dengan feed IG @ayamgorengkari.pakjoko: huruf kecil, biasa dan tebal bercampur, akhiran [nya]/[mu].
 * Kata yang diapit *bintang* tampil tebal (oranye di blok krem). Ditampilkan lewat komponen Judul.
 */
export const KARI = {
  hero: {
    title: "ayam goreng, *disiram kuah* kari[nya]",
    body: "Digoreng garing dulu, baru ketemu kuah kari yang pedas dan hangat.",
    ghost: "KUAH KARI",
    ctaMenu: "Lihat menu",
    ctaLokasi: "Lokasi",
  },
  // Tiga blok warna setelah hero. Setiap blok menambah satu sajian ke piring (urutan sama dengan KARI_STEP_ITEMS).
  steps: [
    { title: "nasi hangat, *di atas daun* pisang[nya]", body: "Paling pas buat kuah karinya.", ghost: "NASI HANGAT" },
    { title: "kurang pedas? *colek sambal* merah[nya]", body: "Sambal merah segar, ambil secukupnya.", ghost: "SAM BAL" },
    { title: "tabur bawang goreng, *lengkap* seporsi[nya]", body: "Renyah di atas kuah yang masih hangat. Tinggal makan.", ghost: "BAWANG GORENG" },
  ],
  lauk: {
    title: "lagi pengin yang mana? *pilih lauk* kari[mu]",
    cta: "Lihat semua menu",
  },
  siram: {
    title: "kulitnya garing, *kuahnya hangat*",
    body: "Ayam dan bebeknya digoreng dulu sampai garing. Setelah itu baru disiram kuah kari rempah yang pedas, lalu ditabur bawang goreng.",
    tip: "Cara makan yang kami suka: siram 2–3 sendok kuah ke nasi, tambah sambal, baru ambil ayamnya.",
  },
  lokasi: {
    title: "udah kebayang enaknya? *langsung mampir* ke outlet[nya]",
    body: "Satu tempat dengan Bakmi Jowo Pak Joko, di belakang Masjid At-Taqwa. Kari siap dari jam 10 pagi, bakminya menyusul jam 4 sore.",
    cta: "Buka di Google Maps",
  },
  menu: { title: "biar nggak bingung, *cek harga* menu kari[nya]", note: "Harga bisa berubah sewaktu-waktu." },
  story: {
    title: "dari dapur pak joko, *sekarang ada* kari[nya]",
    paragraphs: [
      "Kalau malam mungkin kamu sudah akrab dengan Bakmi Jowo Pak Joko di Jl. Kartini. Ayam Goreng Kari Pedas lahir di tempat yang sama, buat yang lapar dari siang.",
      "Idenya sederhana: ayam goreng yang garing, disiram kuah kari rempah yang pedas dan hangat. Seporsinya paling pas dengan nasi putih di atas daun pisang, sambal merah, dan bawang goreng.",
    ],
    chapters: [
      { title: "digoreng *dulu*", body: "Ayam dan bebek digoreng sampai kulitnya garing. Kalau kamu lebih suka tanpa kuah, versi gorengnya juga ada, termasuk lele." },
      { title: "baru *disiram*", body: "Kuah kari kuningnya pedas dan hangat, disiramkan ke ayam yang baru digoreng. Kurang kuah? Ada ekstra kuah kari." },
      { title: "lalu *dilengkapi*", body: "Nasi putih, sambal, bawang goreng, sate kulit, sate usus, tahu, dan tempe. Tinggal pilih mau seramai apa." },
    ],
  },
  cabang: {
    title: "belakang masjid at-taqwa, *jl. kartini no.4*",
    landmark: "Satu tempat dengan Bakmi Jowo Pak Joko",
    payment: "Tunai, transfer, dan QRIS",
    order: "Pesan langsung di outlet",
  },
  footer: { social: "biar nggak ketinggalan, *ikuti terus* kari[nya]", note: "Web ini berisi menu dan lokasi. Pesan langsung di outlet." },
};

/** Akun yang belum punya kolom di tabel Brand; Instagram dan TikTok dibaca dari Brand (Admin). */
export const KARI_SOCIALS = {
  threads: "https://www.threads.com/@ayamgorengkari.pakjoko",
  facebook: "https://www.facebook.com/profile.php?id=61595421868548",
};

/** Jam Bakmi Jowo Pak Joko di outlet yang sama, untuk perbandingan jam buka. */
export const KARI_NEIGHBOR = { name: "Bakmi Jowo Pak Joko", url: "https://bakmijowopakjoko.web.id", opens: "16:00", closes: "23:00" };

export const KARI_BRANCHES = [
  {
    name: "Kartini",
    address: "Jl. Kartini No.4 (belakang Masjid At-Taqwa), Kebonbaru, Kec. Kejaksan, Kota Cirebon",
    openHours: "10.00 – 22.00, Rabu libur",
    hours: weeklyHours("10:00", "22:00", [DAY.RABU]),
    // Pin sama dengan Bakmi Jowo Pak Joko Kartini (satu outlet).
    lat: -6.7103189,
    lng: 108.5582472,
    mapsUrl: "https://www.google.com/maps/place/Ayam+Goreng+Kari+Pak+Joko/data=!4m2!3m1!1s0x2e6ee3585ed986cf:0x18fa51603a55f6b",
  },
];
