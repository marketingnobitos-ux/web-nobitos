# Web Nobitos

Satu aplikasi Next.js 15 untuk situs semua brand kuliner Nobitos + panel Admin. Brand dipilih dari hostname
(mis. `bakmijowopakjoko.web.id`); Admin ada di host `ADMIN_HOST`. Rencana & status kerja: `ROADMAP.md`. Spesifikasi: `PRD.md`.

## Jalankan di komputer (dev)

```bash
npm install
npm run dev
```

- Admin: http://localhost:3000/admin
- Situs brand: http://localhost:3000/preview/<slug>, mis. `/preview/bakmi-pak-joko`
- Cek kode: `npm run typecheck` dan `npm run lint`

## Update situs live (VPS)

Setelah kode di-push:

```bash
ssh nobitos-vps 'bash -s' < scripts/deploy-vps.sh
```

Skrip itu mem-backup database, membangun versi baru di folder terpisah di VPS, mengujinya di port lokal, baru menukarnya
dengan versi yang tayang. Kalau build atau uji gagal, situs live tidak tersentuh. Versi sebelumnya disimpan di
`/home/ubuntu/web-nobitos-sebelumnya`; untuk kembali ke versi itu jalankan
`ssh nobitos-vps 'bash -s -- kembali' < scripts/deploy-vps.sh`. Jangan menjalankan `npm run build` langsung di folder live:
kalau build gagal, file CSS dan JS yang sedang tayang ikut hilang.

Data brand ke DB VPS selalu lewat seed khusus per brand (mis. `npm run apw:seed`), jangan `prisma db seed` penuh.

## Lupa password Admin

Jalankan satu perintah ini di VPS, ganti `emailanda@contoh.com` dengan email admin yang lupa password. Password baru
diminta langsung di terminal (minimal 8 karakter). Kalau email belum terdaftar, akun Super Admin baru dibuat.

```bash
cd /home/ubuntu/web-nobitos && npm run admin:set-password -- emailanda@contoh.com
```

Setelah itu login seperti biasa di halaman `/admin/login`.

## Preview brand yang belum tayang

Brand berstatus Draft atau yang belum punya domain bisa dilihat oleh admin yang sudah login lewat tombol **Preview ↗**
di halaman brand Admin (alamat `/preview/<slug>` di host Admin). Halaman preview diberi `noindex`, tidak tercatat di
analitik, dan menampilkan penanda "Mode preview".
