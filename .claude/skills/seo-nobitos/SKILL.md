---
name: seo-nobitos
description: Perawatan dan audit SEO 4 website brand Nobitos (Aminoto, Bolu Sunyaragi, Bakmi Pak Joko, APW). Pakai saat Fran minta cek SEO, maintenance SEO, "SEO masih jalan?", audit domain brand, cek setelah deploy, atau mengubah title/description/sitemap/JSON-LD/robots di proyek ini. Menghubungkan skill global /seo dengan fakta, domain, dan aturan kerja proyek ini.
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

## Kredensial Google (belum dipasang per 2 Des 2026)

Tanpa API key, PageSpeed sering kena kuota harian bersama. Fran membuat API key sendiri di Google Cloud Console
(aktifkan PageSpeed Insights API + Chrome UX Report API), lalu menyimpannya di
`C:\Users\LENOVO\.config\claude-seo\google-api.json` sebagai `{"api_key": "..."}`. Claude tidak membuat atau mengetik key.
Search Console API butuh OAuth (`google_auth.py --auth --creds client_secret.json`), dijalankan Fran.
Cek status: `"$HOME/.claude/skills/seo/scripts/claude-seo" run google_auth.py --check`.

## Temuan terbuka (2 Des 2026)

- APW: telepon kosong di JSON-LD kedua cabang (menunggu nomor WA dari Fran).
- Bolu: 20 gambar `/placeholder/` di halaman publik (menunggu foto asli).
- Bakmi Ciperna: `addressLocality` kosong (isi "Kabupaten Cirebon" di Admin).
- APW: deskripsi Beranda generik dan 163 karakter (Admin > Isi Halaman).

## Aturan kerja

- Bahasa Indonesia. Audit = baca saja. Push, deploy, ubah server/DB VPS: minta izin Fran dulu.
- Draf TUNGKU (`src/components/templates/tungku/*`, `src/styles/globals.css`, `src/components/animations/Reveal.tsx`, `.claude/launch.json`, `TEMUAN…txt`, `screenshots/`): jangan commit/ubah.
- Build uji di salinan bersih (`git archive HEAD` + file berubah, junction `node_modules`), bukan di folder kerja.
- Jangan rekomendasikan HowTo/FAQPage schema. Core Web Vitals pakai INP.
