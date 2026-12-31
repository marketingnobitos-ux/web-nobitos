#!/usr/bin/env bash
# Deploy web-nobitos di VPS tanpa menyentuh situs live sebelum versi baru lolos uji. Dijalankan dari laptop:
#   ssh nobitos-vps 'bash -s' < scripts/deploy-vps.sh             (deploy commit terbaru di origin/main)
#   ssh nobitos-vps 'bash -s -- kembali' < scripts/deploy-vps.sh  (kembali ke versi sebelumnya; database tidak ikut mundur)
set -euo pipefail

LIVE=/home/ubuntu/web-nobitos
BARU=/home/ubuntu/web-nobitos-build
LAMA=/home/ubuntu/web-nobitos-sebelumnya
APP=web-nobitos
PORT_LIVE=3010
PORT_UJI=3999
UJI_PID=""

selesai() { [ -z "$UJI_PID" ] || kill "$UJI_PID" 2>/dev/null || true; }
trap selesai EXIT

# Tukar .next dan node_modules live dengan isi folder $1; yang lama pindah ke folder $2.
tukar() {
  mkdir -p "$2"
  for d in .next node_modules; do
    mv "$LIVE/$d" "$2/$d"
    mv "$1/$d" "$LIVE/$d"
  done
  pm2 restart "$APP" --no-color >/dev/null
}

# Uji Beranda, Menu, dan file CSS tiap domain brand yang tayang di port $1.
uji() {
  local gagal=0 host html css kode
  for host in $HOSTS; do
    for jalur in / /menu /cabang /cerita; do
      kode=$(curl -s -o /dev/null -m 20 -w '%{http_code}' -H "Host: $host" -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$1$jalur" || true)
      [ "$kode" = 200 ] || { echo "GAGAL $host$jalur: $kode"; gagal=1; }
    done
    html=$(curl -s -m 20 -H "Host: $host" -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$1/" || true)
    css=$(grep -oE '/_next/static/[^"\\ ]+\.css' <<<"$html" | sort -u | head -1 || true)
    kode=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "http://127.0.0.1:$1$css" || true)
    { [ -n "$css" ] && [ "$kode" = 200 ]; } || { echo "GAGAL CSS $host: $kode"; gagal=1; }
  done
  return $gagal
}

tunggu() {
  for _ in $(seq 1 30); do
    curl -s -o /dev/null -m 5 "http://127.0.0.1:$1/" && return 0
    sleep 1
  done
  echo "Server di port $1 tidak menjawab."
  return 1
}

# Dibungkus fungsi: bash membaca skrip ini dari stdin, jadi npm/psql tidak boleh ikut membaca sisa barisnya.
utama() {
  cd "$LIVE"
  DB=$(grep -E '^DATABASE_URL=' .env | head -1 | cut -d= -f2- | tr -d "\"'" | sed 's/?.*//')
  HOSTS=$(psql "$DB" -Atc 'select d.hostname from "Domain" d join "Brand" b on b.id = d."brandId" where b."isPublished" and d."isPrimary" order by 1')
  [ -n "$HOSTS" ] || { echo "Tidak ada domain brand yang tayang untuk diuji."; exit 1; }

  if [ "${1:-}" = kembali ]; then
    [ -f "$LAMA/.next/BUILD_ID" ] || { echo "Tidak ada versi sebelumnya di $LAMA."; exit 1; }
    SEMENTARA=$(mktemp -d /home/ubuntu/web-nobitos-tukar-XXXX)
    tukar "$LAMA" "$SEMENTARA"
    mv "$SEMENTARA/.next" "$SEMENTARA/node_modules" "$LAMA/"
    rmdir "$SEMENTARA"
    tunggu $PORT_LIVE && uji $PORT_LIVE && echo "Kembali ke versi sebelumnya."
    exit
  fi

  ss -ltn | grep -q ":$PORT_UJI " && { echo "Port uji $PORT_UJI sedang dipakai."; exit 1; }

  echo "== 1/5 backup database"
  CADANGAN=/home/ubuntu/backups/web-nobitos-$(TZ=Asia/Jakarta date +%Y%m%d-%H%M)-pre-deploy.dump
  (umask 077 && pg_dump -Fc -f "$CADANGAN" "$DB")
  pg_restore -l "$CADANGAN" >/dev/null
  echo "$CADANGAN"

  echo "== 2/5 build di folder terpisah"
  git fetch -q origin main
  rm -rf "$BARU"
  git clone -q --branch main "$(git remote get-url origin)" "$BARU"
  [ "$(git -C "$BARU" rev-parse HEAD)" = "$(git rev-parse origin/main)" ]
  git -C "$BARU" log --oneline -1
  cp -p .env "$BARU/.env"
  cd "$BARU"
  npm ci --no-audit --no-fund --loglevel=error
  # Google Fonts sesekali memberi alamat font tanpa akhiran .woff2 dan next/font langsung gagal. Hanya kegagalan itu yang diulang.
  for ke in 1 2 3 4 5; do
    nice -n 10 npm run build > build.log 2>&1 && break
    if [ "$ke" = 5 ] || ! grep -q 'An error occurred in `next/font`' build.log; then
      tail -30 build.log
      echo "Build gagal. Situs live tidak berubah."
      exit 1
    fi
    echo "Build ke-$ke gagal mengambil font Google, diulang."
    sleep 5
  done

  echo "== 3/5 migrasi database"
  npx prisma migrate deploy 2>&1 | tail -2

  echo "== 4/5 uji versi baru di port $PORT_UJI"
  node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $PORT_UJI > uji.log 2>&1 &
  UJI_PID=$!
  tunggu $PORT_UJI && uji $PORT_UJI || { tail -20 uji.log; echo "Uji gagal. Situs live tidak berubah."; exit 1; }
  kill "$UJI_PID"
  UJI_PID=""

  echo "== 5/5 tukar dengan versi live"
  cd "$LIVE"
  git merge -q --ff-only origin/main
  rm -rf "$LAMA"
  # Tanggal lastmod sitemap dibuat saat build dan dibaca dari folder live, jadi ikut disalin sebelum restart.
  cp "$BARU/src/data/content-dates.json" "$LIVE/src/data/content-dates.json"
  tukar "$BARU" "$LAMA"
  if tunggu $PORT_LIVE && uji $PORT_LIVE; then
    rm -rf "$BARU"
    echo "Selesai: $(git log --oneline -1)"
  else
    echo "Versi baru bermasalah setelah ditukar. Kembalikan dengan: bash -s -- kembali"
    exit 1
  fi
}
utama "$@" </dev/null
