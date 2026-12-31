---
name: seo-nobitos
description: Perawatan dan audit SEO 5 website brand Nobitos (Aminoto, Bolu Sunyaragi, Bakmi Pak Joko, APW, Ayam Goreng Kari). Pakai saat Fran minta cek SEO, maintenance SEO, "SEO masih jalan?", audit domain brand, cek setelah deploy, atau mengubah title/description/sitemap/JSON-LD/robots di proyek ini. Menghubungkan skill global /seo dengan fakta, domain, dan aturan kerja proyek ini.
---

# SEO Web Nobitos

Skill proyek. Skill global `/seo` (claude-seo, terpasang di `~/.claude/skills/seo`) dipakai untuk analisis;
file ini memberi konteks proyek supaya hasilnya tepat dan aman.

## Domain live

| Brand | Domain | Template | Catatan |
|---|---|---|---|
| Pecel Lele Sambel Dadak Aminoto | pecelleleaminoto.web.id | DADAK | 3 cabang: Cipto, Sumber, Ciledug |
| Bolu Sunyaragi | bolusunyaragi.web.id | EDITORIAL | 3 cabang; ada /galeri; foto produk masih placeholder |
| Bakmi Jowo Anglo Pak Joko | bakmijowopakjoko.web.id | ANGLO | 2 cabang: Kartini, Ciperna |
| Ayam Panggang Wicaksono (APW) | ayampanggangwicaksono.web.id | GERABAH | 2 cabang: Kesambi, Sumber. Cipto = data contoh, jangan dipakai |
| Ayam Goreng Kari Pedas Pak Joko | ayamgorengkaripakjoko.web.id | KARI | 1 outlet: Kartini (satu tempat dengan Bakmi). Tayang 31 Des 2026 |

- `nobitos.web.id` = Admin (robots `Disallow: /`), bukan situs publik. Sayur Lodeh Bu Joko ditunda.
- Halaman per domain: `/`, `/menu`, `/cabang`, `/cerita` (+ `/galeri` Bolu). Bisnis lokal (rumah makan, Cirebon).

## Di mana kode SEO

- `src/lib/seo.ts`: metadata, canonical, OG, `homeTitle`, judul/deskripsi per halaman (PageContent `seo/halaman`, bisa diubah di Admin > Isi Halaman).
- `src/app/sitemap.ts` + `src/lib/content-dates.ts` + `scripts/content-dates.mjs`: sitemap; lastmod = paling baru dari Brand, PageContent, AdminActivity, dan commit git per brand/template (`src/data/content-dates.json` dibuat saat `npm run build`).
- `src/app/robots.ts`, `src/app/llms.txt`, `src/app/og-image`.
- JSON-LD cabang (Restaurant/Bakery, jam, geo, telepon), Menu, BreadcrumbList, WebSite/Organization: cari `application/ld+json` di `src/`.
- Data brand: DB (Admin) + `src/data/brands/*.ts` + skrip `prisma/<slug>-cabang.ts`, `prisma/<slug>-menu.ts`.
- Riwayat audit: `ROADMAP.md` bagian F6.14 (Paket 1–4), `AUDIT-F7.2.md`, `PANDUAN-SEARCH-CONSOLE-GBP.md`.

## Rutin perawatan (sebulan sekali atau setelah deploy)

1. Cek cepat live (baca saja): `bash .claude/skills/seo-nobitos/cek-live.sh`
   Harus: semua 200, 1 H1, JSON-LD ada, tanpa NOINDEX, http & www 301 ke https apex, SSL > 30 hari, verifikasi Search Console = 1.
2. Bandingkan dengan baseline (deteksi regresi title/description/canonical/H1/schema):
   `"$HOME/.claude/skills/seo/scripts/claude-seo" run drift_compare.py https://<domain>/<halaman>`
   Baseline 16 halaman direkam 2 Des 2026. Setelah perubahan yang disengaja, rekam ulang:
   `"$HOME/.claude/skills/seo/scripts/claude-seo" run drift_baseline.py --skip-cwv https://<domain>/<halaman>`
3. Kecepatan: `/seo google pagespeed <url>` (butuh API key, lihat bawah) atau pagespeed.web.dev manual.
4. Search Console (Fran): halaman terindeks, status sitemap, kata kunci. Google Business Profile tiap cabang: jam, telepon, link website.
5. Untuk analisis lebih dalam: `/seo local <url>` (paling relevan: rumah makan), `/seo schema <url>`, `/seo page <url>`, `/seo audit <url>`.

## Kredensial Google (API key dipasang 3 Des 2026)

API key "SEO PageSpeed CrUX (Claude)" di proyek Google Cloud `marketing-nobitos-apps` (akun Marketing Nobitos),
dibatasi hanya PageSpeed Insights API + Chrome UX Report API. Tersimpan di
`C:\Users\LENOVO\.config\claude-seo\google-api.json` (di luar repo, jangan di-commit). Dibuat Claude atas permintaan Fran.
Uji: `"$HOME/.claude/skills/seo/scripts/claude-seo" run pagespeed_check.py https://<domain>/ --strategy mobile`.
CrUX (data pengunjung nyata) belum ada: trafik Chrome 4 domain masih di bawah ambang Google.
Search Console API butuh OAuth (`google_auth.py --auth --creds client_secret.json`), belum dipasang.
Cek status: `"$HOME/.claude/skills/seo/scripts/claude-seo" run google_auth.py --check`.

## Temuan terbuka (2 Des 2026)

- Ayam Goreng Kari (31 Des 2026): sitemap sudah dikirim ke Search Console (Sukses, 4 halaman). Belum: profil Google Maps
  sendiri (tombol Maps masih membuka profil Bakmi Kartini), nomor WA, baseline drift. PageSpeed mobile 31 Des:
  Beranda 99, Menu 100, Lokasi 99.
- APW: telepon kosong di JSON-LD kedua cabang (menunggu nomor WA dari Fran).
- Bolu: 20 gambar `/placeholder/` di halaman publik (menunggu foto asli).
- GBP (cek 2 Des): Bolu Stasiun Kejaksan dan APW Sumber belum punya profil di Maps. APW Kesambi ada tapi belum
  diklaim ("Klaim bisnis ini"). Bakmi Ciperna ada sebagai "Bakmi Jowo Pak Joko Temanggung", dipegang pemilik mitra
  (cabang kerja sama/franchise, bukan tugas tertunda; ubah lewat pemilik mitra atau "Sarankan edit").
  Link website untuk APW Kesambi dan Ciperna sudah diusulkan lewat "Sarankan edit" (menunggu Google).
- Search Console (2 Des): Bolu hanya / dan /cerita terindeks; /menu, /cabang, /galeri "Ditemukan - tidak diindeks",
  sudah diminta indeks 2 Des. Domain lain: semua halaman terindeks (sisa = og-image, font, /5 404, wajar).
- PageSpeed mobile (2 Des): Bolu 99, Bakmi 99, APW 94, Aminoto 90 (LCP 3,3 dtk, FCP 1,2 dtk; 86 sebelum salinan 640 px, 89 sebelum dd54ad0).
  Sisa LCP Aminoto bukan gambar: semua brand mengunduh JS yang sama (±211 KB gzip, termasuk framer-motion)
  dan CSS Tailwind gabungan semua template (21 KB gzip). JS siap sebelum CSS, jalan dulu, layar pertama baru
  tergambar ±1 dtk kemudian (uji HP lambat lokal: CSS selesai 1,1 dtk, FCP 2,1 dtk). `experimental.inlineCss`
  sudah dicoba 2 Des: CSS ikut terkirim dua kali di payload RSC (HTML 28 jadi 69 KB gzip), jangan dipakai.
  Perbaikan besar = pecah CSS global per template + keluarkan framer-motion dari layout umum; terhalang draf
  TUNGKU (globals.css, Reveal.tsx), kerjakan setelah draf itu selesai.
- GBP "Pembaruan Google" di 6 profil: kolom alamat lebih dari 80 karakter (alamat dobel). Keputusan Fran 3 Des:
  biarkan dulu (ubah alamat bisa memicu verifikasi ulang, manfaat kecil). Rapikan saat klaim APW Kesambi /
  buat profil Kejaksan & APW Sumber (verifikasi memang terjadi), mulai 1 profil ulasan paling sedikit, tunggu
  1–2 minggu. Langsung rapikan hanya kalau Google memaksa (profil ditangguhkan / wajib perbaiki alamat).
  Isi nanti: "Alamat baris 1" = jalan + nomor saja.
- Selesai 2 Des: Ciperna `addressLocality` Cirebon; deskripsi Beranda APW; link website GBP Bolu Kartini,
  Bolu Kedawung, Bakmi Kartini diganti ke domain .web.id; jam GBP Aminoto 10.00–22.00 (Jumat 12.45);
  jam dan telepon GBP Bolu Kartini, Bolu Kedawung, Bakmi Kartini disamakan dengan website.

## Aturan kerja

- Bahasa Indonesia. Audit = baca saja. Push, deploy, ubah server/DB VPS: minta izin Fran dulu.
- Draf TUNGKU (`src/components/templates/tungku/*`, `src/styles/globals.css`, `src/components/animations/Reveal.tsx`, `.claude/launch.json`, `TEMUAN…txt`, `screenshots/`): jangan commit/ubah.
- Build uji di salinan bersih (`git archive HEAD` + file berubah, junction `node_modules`), bukan di folder kerja.
- Jangan rekomendasikan HowTo/FAQPage schema. Core Web Vitals pakai INP.
