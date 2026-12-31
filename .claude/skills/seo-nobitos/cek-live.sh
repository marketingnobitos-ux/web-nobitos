#!/usr/bin/env bash
# Cek cepat SEO live 5 domain brand Nobitos (baca saja, tidak mengubah apa pun).
# Pakai: bash .claude/skills/seo-nobitos/cek-live.sh
DOMAINS="pecelleleaminoto.web.id bolusunyaragi.web.id bakmijowopakjoko.web.id ayampanggangwicaksono.web.id ayamgorengkaripakjoko.web.id"

for d in $DOMAINS; do
  echo "===== $d"
  # Status tiap URL di sitemap
  urls=$(curl -s --max-time 20 "https://$d/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//')
  [ -z "$urls" ] && echo "  !! sitemap.xml kosong / gagal"
  for u in $urls; do
    code=$(curl -s -o /tmp/nobitos-seo.html -w '%{http_code}' --max-time 20 "$u")
    title=$(grep -o '<title>[^<]*' /tmp/nobitos-seo.html | head -1 | sed 's/<title>//')
    h1=$(grep -o '<h1' /tmp/nobitos-seo.html | wc -l)
    ld=$(grep -o 'application/ld+json' /tmp/nobitos-seo.html | wc -l)
    noindex=$(grep -o '<meta name="robots"[^>]*noindex' /tmp/nobitos-seo.html | head -1)
    ph=$(grep -o '/placeholder/' /tmp/nobitos-seo.html | wc -l)
    echo "  $code h1=$h1 jsonld=$ld placeholder=$ph ${noindex:+NOINDEX!} $u | $title"
  done
  echo "  lastmod: $(curl -s "https://$d/sitemap.xml" | grep -o '<lastmod>[^<]*' | head -1 | sed 's/<lastmod>//')"
  echo "  robots.txt: $(curl -s -o /dev/null -w '%{http_code}' https://$d/robots.txt)  llms.txt: $(curl -s -o /dev/null -w '%{http_code}' https://$d/llms.txt)  og-image: $(curl -s -o /dev/null -w '%{http_code}' https://$d/og-image)"
  echo "  http -> $(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' http://$d/)"
  echo "  www  -> $(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' https://www.$d/)"
  echo "  SSL  $(echo | openssl s_client -servername $d -connect $d:443 2>/dev/null | openssl x509 -noout -enddate)"
  echo "  DNS verifikasi Search Console: $(nslookup -type=TXT $d 8.8.8.8 2>/dev/null | grep -c google-site-verification)"
done
