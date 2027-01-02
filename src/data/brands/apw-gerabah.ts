// Konten halaman Ayam Panggang Wicaksono untuk template GERABAH ("Bara & Asap", versi bersih 2 Jan 2027), ditulis di kode.
// Arah desain: foto makanan asli memenuhi layar, satu kalimat besar, tanpa kotak dan hiasan. Tiap info cukup muncul sekali.
// Sumber fakta: BRIEF-APW.md (menu cetak resmi, bio IG) + caption TikTok resmi @ayampanggang.wicaksono
// (grand opening 14 Juni 2026, "depan Jagoan Khitan", "dipanggang pakai tungku grabah", "kalau udah agak gelap tandanya matang").
// Web ini etalase, bukan untuk pesan: tidak ada keranjang, tombol order, atau link GrabFood/GoFood.
// Klaim yang belum dikonfirmasi (pendiri, resep turun-temurun, halal, penghargaan, rating) tidak ditulis.
import { APW } from "@/data/brands/apw";

export type GerabahPhoto = { src: string; alt: string; width: number; height: number };

/**
 * Foto asli APW (video dapur, foto piring, dan foto kamera Fran), warnanya disamakan oleh `npm run apw:foto`.
 * Ganti file dengan nama yang sama (WebP) di public/brands/apw/foto/ kalau ada foto baru, lalu `npm run images:variants`.
 */
export const GR_PHOTOS = {
  /** Piring hero Beranda: latar transparan. */
  heroPiring: {
    src: "/brands/apw/foto/hero-piring-ayam.webp",
    alt: "Sepiring ayam panggang paha dengan nasi putih, sambal, timun, dan kol di atas alas kertas",
    width: 960,
    height: 601,
  },
  ayamDekat: {
    src: "/brands/apw/foto/ayam-dekat.webp",
    alt: "Ayam panggang berwarna gelap mengilap dilihat dari dekat, bersama kol segar",
    width: 1200,
    height: 1537,
  },
  deretTungku: {
    src: "/brands/apw/foto/deret-tungku.webp",
    alt: "Deretan tungku gerabah bertutup di dapur Ayam Panggang Wicaksono",
    width: 1296,
    height: 860,
  },
  langkahBumbu: {
    src: "/brands/apw/foto/langkah-bumbu.webp",
    alt: "Tangan bersarung plastik membalurkan bumbu rempah ke potongan ayam",
    width: 740,
    height: 924,
  },
  langkahTungku: {
    src: "/brands/apw/foto/langkah-tungku.webp",
    alt: "Potongan ayam di atas jaring dalam tungku gerabah, api kompor biru menyala di bawahnya",
    width: 960,
    height: 1200,
  },
  langkahAngkat: {
    src: "/brands/apw/foto/langkah-angkat.webp",
    alt: "Ayam panggang yang sudah matang diangkat ke piring dari tungku gerabah yang berasap",
    width: 870,
    height: 1087,
  },
  asapDekat: {
    src: "/brands/apw/foto/asap-tungku-dekat.webp",
    alt: "Ayam di dalam tungku gerabah yang penuh asap",
    width: 1170,
    height: 936,
  },
  piringTangan: {
    src: "/brands/apw/foto/piring-di-tangan.webp",
    alt: "Seporsi ayam panggang dengan nasi, sambal, timun, dan kol, siap disajikan",
    width: 1170,
    height: 936,
  },
  suasanaMalam: {
    src: "/brands/apw/foto/suasana-malam.webp",
    alt: "Pengunjung makan bersama di bawah spanduk Ayam Panggang Wicaksono Kesambi pada malam hari",
    width: 1170,
    height: 680,
  },
} satisfies Record<string, GerabahPhoto>;

export type GerabahPhotoKey = keyof typeof GR_PHOTOS;

export const GR = {
  /** Nama pendek untuk ruang sempit (rail, footer kecil). */
  shortName: "APW",
  slogan: APW.slogan,
  tagline: APW.tagline,
  /** Sejak grand opening (caption TikTok resmi 13 & 14 Juni 2026). */
  since: "Buka sejak 14 Juni 2026",
  /** Wilayah semua cabang, untuk label singkat. */
  area: "4 cabang di Cirebon",
  /**
   * Info tambahan per cabang, dicocokkan dengan nama cabang di DB. Jam buka tidak ditulis di sini: dibaca dari tabel
   * BranchHours (Admin > Lokasi & Jam Buka).
   */
  branchInfo: {
    // Patokan dari caption TikTok resmi ("Depan Jagoan Khitan").
    Kesambi: { landmark: "Depan Klinik Jagoan Khitan" },
    // Dari Fran (17 Nov 2026): pin Maps sama dengan Pecel Lele Sambel Dadak Aminoto Sumber.
    Sumber: { landmark: "Satu tempat dengan Pecel Lele Sambel Dadak Aminoto Sumber" },
    // Fakta Brand 9 & 30 Des 2026: menempati cabang Aminoto Cipto dan Aminoto Ciledug.
    "Cipto 2": { landmark: "Depan Rabbani, di dalam Pecel Lele Sambel Dadak Aminoto Cipto" },
    Ciledug: { landmark: "Satu tempat dengan Pecel Lele Sambel Dadak Aminoto Ciledug" },
  } as Record<string, { landmark: string }>,

  home: {
    hero: {
      title: ["Dipanggang di tungku,", "smokie-nya bikin nagih."],
      body: "Ayam dibaluri bumbu rempah, lalu dipanggang di dalam tungku gerabah sampai wangi bakarannya keluar.",
    },
    proses: {
      title: ["Tiga langkah", "sebelum sampai", "di piringmu"],
      lead: "Semua dikerjakan di dapur terbuka di bawah tenda kami, jadi kamu bisa lihat sendiri tungkunya mengepul.",
      steps: [
        {
          title: "Bumbu rempah meresap",
          body: "Potongan ayam dibaluri bumbu rempah dan didiamkan dulu, biar bumbunya masuk sampai ke dalam.",
          photo: "langkahBumbu",
        },
        {
          title: "Masuk tungku gerabah",
          body: "Ayam ditata di atas jaring di dalam tungku gerabah, api kompor menyala di bawahnya. Asapnya yang bikin khas.",
          photo: "langkahTungku",
        },
        {
          title: "Diangkat saat gelap mengilap",
          body: "Kalau warnanya sudah gelap dan mengilap, tandanya matang. Diangkat, langsung disajikan selagi hangat.",
          photo: "langkahAngkat",
        },
      ] as { title: string; body: string; photo: GerabahPhotoKey }[],
    },
    menu: { title: "Pilih ayam, lengkapi lauknya", cta: "Menu lengkap" },
    suasana: {
      title: "Malam Minggu kali ini makan di mana?",
      body: "Tenda kami di Kesambi ramai dari sore. Meja panjang di bawah tenda, makan bareng, ngobrol sampai malam.",
    },
    lokasi: { title: "Pilih cabang terdekat", more: "Detail cabang" },
  },

  menu: {
    title: ["Menu"],
    lead: "Semua harga dalam rupiah. Harga dapat berubah sewaktu-waktu.",
    /** Catatan tercetak di menu resmi. */
    note: "Menu anak tidak pedas, tanpa bumbu panggang.",
  },

  story: {
    title: ["Cerita dari tungku"],
    lead: "Ayam Panggang Wicaksono buka di Kesambi, Cirebon, sejak 14 Juni 2026, dan kini juga di Sumber, Cipto 2, dan Ciledug. Dapur kami berpusat di deretan tungku gerabah.",
    chapters: [
      {
        title: "Dipanggang di tungku gerabah",
        body: "Bukan di atas arang terbuka: ayam masuk ke dalam tungku gerabah, api kompor menyala di bawahnya. Panasnya tertahan di dinding tanah liat, asapnya ikut membungkus ayam. Dari situ aroma smokie yang khas.",
        photo: "asapDekat",
      },
      {
        title: "Rempahnya meresap dulu",
        body: "Sebelum dipanggang, ayam dibaluri bumbu rempah dan didiamkan supaya bumbunya masuk. Saat dipanggang, rempah itu terbakar pelan sampai wanginya keluar.",
        photo: "langkahBumbu",
      },
      {
        title: "Tandanya: gelap mengilap",
        body: "Kami tunggu sampai warnanya gelap dan mengilap. Baru diangkat dan disajikan bersama nasi hangat, sambal, dan lalapan.",
        photo: "piringTangan",
      },
    ] as { title: string; body: string; photo: GerabahPhotoKey }[],
    extras: [
      {
        title: "Pilih sesukamu",
        body: "Ayam negeri atau ayam kampung, bagian dada atau paha. Mau selain ayam? Ada bebek panggang dan ikan gurame panggang. Lengkapi dengan sate usus, sate kulit, ati ampela, tempe, tahu, kol goreng, pete, atau krupuk.",
      },
      { title: "Buat semua umur", body: "Datang bareng anak? Ada menu anak yang tidak pedas, tanpa bumbu panggang." },
      { title: "Empat cabang", body: "Kesambi buka 17.00–00.00 WIB, Kamis libur. Sumber, Cipto 2, dan Ciledug buka 10.00–22.00 WIB setiap hari, satu tempat dengan Pecel Lele Aminoto." },
    ],
    // TODO: konfirmasi Fran — asal-usul (siapa Wicaksono; logo tertulis "Sejak 2024"). Sengaja belum ditulis.
  },

  branches: {
    title: ["Empat cabang"],
    lead: "Kesambi dan Cipto 2 sama-sama di Jl. DR. Cipto Mangunkusumo: Kesambi di No.142, Cipto 2 di No.93 depan Rabbani. Sumber di Jl. Pangeran Cakrabuana, Ciledug di dekat pintu tol.",
    follow: "Kabar terbaru di media sosial",
  },

  footer: { note: "Web ini hanya informasi menu & lokasi. Pesan langsung di tempat." },
};
