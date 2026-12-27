#!/bin/bash
# Builds everything the server needs into deploy/out. Uploads nothing.
#   public_html/  the app, plus the one PHP file that starts Laravel
#   laravel/      the API, without tests, secrets or local files
#   install.sh    first installation on the VPS (see deploy/vps)
#   data.sql.gz   the hadith and Quran tables (structure comes from the migrations)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=deploy/out
rm -rf "$OUT"; mkdir -p "$OUT/laravel"

(cd apps/mobile && npx expo export -p web --output-dir "../../$OUT/public_html" >/dev/null) &
WEB=$!
rsync -a --exclude .env --exclude vendor --exclude node_modules --exclude tests --exclude '.phpunit*' --exclude .DS_Store \
  --exclude 'storage/logs/*' --exclude 'storage/framework/*/*' --exclude 'storage/app/*' --exclude 'bootstrap/cache/*' \
  --exclude '*.sqlite' --exclude public apps/api/ "$OUT/laravel/"
mkdir -p "$OUT"/laravel/{public,bootstrap/cache,storage/logs,storage/app,storage/framework/{cache/data,sessions,views}}
composer install --working-dir="$OUT/laravel" --no-dev --optimize-autoloader --no-interaction --no-scripts --quiet
mysqldump -uroot --single-transaction --skip-comments --no-create-info --complete-insert --default-character-set=utf8mb4 --set-gtid-purged=OFF \
  --skip-add-locks --skip-triggers --no-tablespaces --hex-blob imaan_rising \
  $(mysql -uroot -N imaan_rising -e "show tables" | grep -E '^(hadith|quran)_') | gzip > "$OUT/data.sql.gz"
wait $WEB
cp deploy/index.php "$OUT/public_html/index.php"
cp deploy/htaccess "$OUT/public_html/.htaccess"
rm -f "$OUT/public_html/metadata.json"
cp deploy/env.production.example "$OUT/laravel/.env.example"
cp deploy/vps/* "$OUT/"   # what install.sh needs on the VPS
find "$OUT" -name .env | grep . && { echo "A .env got in"; exit 1; }
du -sh "$OUT"/*
