// Konten halaman Ayam Panggang Wicaksono (template TUNGKU), ditulis di kode.
// Sumber fakta: menu cetak resmi & keterangan Fran (29 Sep 2026) + akun Instagram resmi @ayampanggangwicaksono
// (bio: slogan, alamat, jam buka; caption & video reel 17 Jul dan 28 Agu 2026: proses panggang di tungku gerabah).
// Desain: Figma "APW — Template Tungku (web)" https://www.figma.com/design/LkzvL90pPoUNbf3GnoagWl
// Web ini etalase, bukan untuk pesan: tidak ada keranjang, tombol order, atau link GrabFood/GoFood.
// Klaim yang belum dikonfirmasi (tahun berdiri, pendiri, resep turun-temurun, halal, penghargaan) tidak ditulis.
import { DAY, weeklyHours } from "@/lib/hours";

/**
 * Foto sementara: potongan adegan dari video reel Instagram resmi APW (resolusi 720 px).
 * Ganti file di public/brands/apw/foto/ dengan nama yang sama (WebP), atau ubah path di sini.
 */
export const APW_IMAGES = {
  /** Hero terang: foto sajian di meja putih, sengaja dibuat sedikit buram & cerah supaya nama brand terbaca tanpa overlay. */
  hero: {
    src: "/brands/apw/foto/hero-sajian-terang.webp",
    alt: "Sepiring nasi, lalapan, sambal, dan ayam panggang di atas meja putih",
  },
  /** Foto lebar penuh section Cerita (Beranda). */
  ceritaLebar: {
    src: "/brands/apw/foto/cerita-lebar-tungku-gerabah.webp",
    alt: "Tangan memegang potongan ayam berbumbu di atas tungku gerabah yang mengepul",
  },
  ceritaMasuk: {
    src: "/brands/apw/foto/cerita-ayam-masuk-tungku.webp",
    alt: "Tangan bersarung plastik memasukkan ayam berbumbu rempah ke dalam tungku gerabah",
  },
  ceritaDeretan: {
    src: "/brands/apw/foto/cerita-deretan-tungku.webp",
    alt: "Juru masak membuka tutup tungku gerabah yang berasap di dapur Ayam Panggang Wicaksono",
  },
  suasana: {
    src: "/brands/apw/foto/suasana-warung-ramai.webp",
    alt: "Outlet Ayam Panggang Wicaksono ramai pengunjung di bawah spanduk merah saat senja",
  },
  cabang: {
    src: "/brands/apw/foto/cabang-kesambi-malam.webp",
    alt: "Tampak depan outlet Ayam Panggang Wicaksono di Kesambi pada malam hari, penuh pengunjung",
  },
  logo: { src: "/brands/apw/foto/logo-apw.webp", alt: "Logo Ayam Panggang Wicaksono" },
} as const;

/** Cabang Kesambi (pertama, buka 14 Juni 2026). Ditulis ke DB oleh `npm run apw:seed` / `apw:cabang`; halaman membaca dari DB. */
export const APW_BRANCH = {
  slug: "kesambi",
  name: "Kesambi",
  /** Wilayah, untuk label singkat. */
  area: "Kesambi, Cirebon",
  // Alamat dari bio Instagram resmi (dipakai atas persetujuan Fran, 29 Sep 2026).
  address: "Jl. DR. Cipto Mangunkusumo No.142, Kesambi, Kec. Kesambi, Kota Cirebon, Jawa Barat 45134",
  // Jam dari Fran (17 Nov 2026), sama dengan bio TikTok resmi: 17.00–00.00, Kamis libur.
  openHours: "17.00 – 00.00 WIB, Kamis libur",
  hours: weeklyHours("17:00", "00:00", [DAY.KAMIS]),
  // TODO: konfirmasi Fran — nomor WhatsApp cabang. Kosong = tombol WA tidak dirender.
  whatsapp: null as string | null,
  // Pin Google Maps resmi dari Fran (23 Okt 2026), tempat "Ayam Panggang Wicaksono".
  mapsUrl: "https://maps.app.goo.gl/9mLpQbZKeGuHNsAo9" as string | null,
  // Koordinat dari pin di atas (JSON-LD `geo`).
  lat: -6.731826 as number | null,
  lng: 108.55016 as number | null,
};

/** Cabang Sumber (dari Fran, 17 Nov 2026): satu tempat dengan Pecel Lele Sambel Dadak Aminoto Sumber. */
export const APW_SUMBER = {
  slug: "sumber",
  name: "Sumber",
  area: "Sumber, Kab. Cirebon",
  // Pin dari Fran = tempat Aminoto Sumber; alamat & koordinat sama dengan cabang Sumber di src/data/brands/aminoto.ts.
  address: "Jl. Pangeran Cakrabuana No.8, Kemantren, Kec. Sumber, Kabupaten Cirebon 45611",
  // Jam dari Fran (17 Nov 2026). TODO: konfirmasi Fran — bio TikTok resmi menulis 11.00–22.00, setiap hari.
  openHours: "10.00 – 22.00 WIB, setiap hari",
  hours: weeklyHours("10:00", "22:00"),
  // TODO: konfirmasi Fran — nomor WhatsApp cabang Sumber.
  whatsapp: null as string | null,
  mapsUrl: "https://maps.app.goo.gl/Das6D7ae2z6v8ZjYA" as string | null,
  lat: -6.7585171 as number | null,
  lng: 108.4922366 as number | null,
};

/** Cabang Cipto 2 (Fakta Brand, 9 Des 2026): di dalam Aminoto Cipto. Beda dengan Kesambi (No.142) di jalan yang sama. */
export const APW_CIPTO_2 = {
  slug: "cipto-2",
  name: "Cipto 2",
  area: "Kesambi, Cirebon",
  // Alamat, pin & koordinat sama dengan cabang Cipto di src/data/brands/aminoto.ts.
  address: "Jl. DR. Cipto Mangunkusumo No.93 (depan Rabbani), Pekiringan, Kec. Kesambi, Kota Cirebon 45132",
  openHours: "10.00 – 22.00 WIB, setiap hari",
  hours: weeklyHours("10:00", "22:00"),
  whatsapp: null as string | null,
  mapsUrl: "https://www.google.com/maps/place/Pecel+Lele+Sambel+Dadak+Aminoto/data=!4m2!3m1!1s0x2e6ee3a563e85147:0xacc385845008a051" as string | null,
  lat: -6.7222999 as number | null,
  lng: 108.5508315 as number | null,
};

/** Cabang Ciledug (dikonfirmasi Fran 30 Des 2026): satu tempat dengan Aminoto Ciledug. */
export const APW_CILEDUG = {
  slug: "ciledug",
  name: "Ciledug",
  area: "Ciledug, Kab. Cirebon",
  // Pin & koordinat sama dengan cabang Ciledug di src/data/brands/aminoto.ts.
  address: "Dekat pintu tol Ciledug, Ciledug Kulon, Kec. Ciledug, Kabupaten Cirebon 45188",
  openHours: "10.00 – 22.00 WIB, setiap hari",
  hours: weeklyHours("10:00", "22:00"),
  whatsapp: null as string | null,
  mapsUrl: "https://maps.app.goo.gl/5w4LEtTEFnhvY5Jy6" as string | null,
  lat: -6.8894375 as number | null,
  lng: 108.7526875 as number | null,
};

/** Semua cabang APW, urut tampil. Cabang baru ditaruh di akhir supaya urutan cabang lama di DB tidak bentrok. */
export const APW_BRANCHES = [APW_BRANCH, APW_SUMBER, APW_CIPTO_2, APW_CILEDUG];

export const APW = {
  /** Teks tagline tercetak di menu resmi. */
  tagline: "Nikmati sajian lezat ayam panggang dan aneka pilihan menu segar!",
  /** Slogan di bio & logo Instagram ("SMOKIE NYA BIKIN NAGIH"). */
  slogan: "Smokie-nya bikin nagih.",

  hero: {
    /** Nama brand dipecah dua baris di hero & logo teks. */
    lines: ["Ayam Panggang", "Wicaksono"],
  },

  // Section "Cerita" di Beranda.
  intro: {
    title: "Cerita",
    body: "Ayam dibaluri bumbu rempah, lalu dipanggang di dalam tungku gerabah sampai wangi bakarannya keluar. Itu smokie yang bikin nagih.",
    cta: "Cerita lengkap",
  },

  featured: {
    title: "Menu Unggulan",
    more: "Lihat deskripsi",
    cta: "Semua menu",
  },

  /** Kalimat di atas foto suasana (Beranda). */
  quote: "Buka dari sore sampai tengah malam. Datang sendiri, bareng teman, atau sekeluarga.",

  location: { title: "Cabang", cta: "Lihat cabang" },

  instagram: { title: "Ikuti di Instagram" },

  // Halaman Cerita.
  story: {
    title: "Cerita",
    chapters: [
      {
        title: "Dari tungku gerabah",
        body: "Di outlet kami di Jl. DR. Cipto Mangunkusumo, Kesambi, deretan tungku gerabah jadi pusat dapur. Ayam yang sudah dibaluri bumbu rempah masuk ke dalam tungku, lalu dipanggang di sana.",
        image: "ceritaDeretan",
      },
      {
        title: "Tanda matangnya",
        body: "Kami tunggu sampai warnanya gelap mengilap. Rempahnya meresap, lalu terpanggang sampai aromanya keluar. Wangi bakaran itu biasanya tercium duluan, bahkan dari jauh.",
        image: "ceritaMasuk",
      },
    ],
    extras: [
      {
        title: "Pilih sesukamu",
        body: "Ayam negeri atau ayam kampung, bagian dada atau paha. Mau selain ayam? Ada bebek panggang. Lengkapi dengan tempe, tahu, sate usus, sate kulit, sate ati ampela, kol goreng, pete, atau krupuk, lalu es teh kampul atau es jeruk.",
      },
      { title: "Buat semua umur", body: "Datang bareng anak? Ada menu anak yang tidak pedas, tanpa bumbu panggang." },
    ],
    closing: {
      title: "Sore sampai tengah malam",
      body: "Buka 16.00–00.00 WIB, Kamis libur. Kami tunggu di Kesambi, Cirebon.",
    },
    // TODO: konfirmasi Fran — asal-usul (siapa Wicaksono; logo tertulis "Sejak 2024"). Sengaja belum ditulis.
  },

  // Halaman Menu.
  menu: {
    title: "Menu",
    lead: "Semua harga dalam rupiah. Harga dapat berubah sewaktu-waktu.",
    /** Catatan tercetak di menu resmi. */
    note: "Menu anak tidak pedas, tanpa bumbu panggang.",
  },

  // Halaman Cabang.
  branches: {
    title: "Cabang",
    lead: "Temukan kami di Kesambi, Cirebon.",
    follow: "Ikuti kabar terbaru",
  },
};

export type ApwImageKey = keyof typeof APW_IMAGES;
