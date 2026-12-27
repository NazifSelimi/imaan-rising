#!/bin/bash
# First installation, run once on the VPS as root, from the folder the package was uploaded to.
# Everything it makes is new and has its own name; it stops if any of it already exists.
set -euo pipefail
cd "$(dirname "$0")"
SITE=/var/www/imaan DB=imaan_rising
for x in "$SITE" /etc/imaan /etc/nginx/sites-available/imaanrising.conf /etc/systemd/system/imaan-php.service; do
  [ ! -e "$x" ] || { echo "$x already exists, nothing done"; exit 1; }
done
! id imaan >/dev/null 2>&1 || { echo "user imaan already exists, nothing done"; exit 1; }
[ -z "$(mysql -N -e "show databases like '$DB'")" ] || { echo "database $DB already exists, nothing done"; exit 1; }
[ -x /usr/sbin/php-fpm8.4 ] || { echo "no PHP 8.4 FPM"; exit 1; }
nginx -t

useradd --system --home-dir "$SITE" --shell /usr/sbin/nologin imaan
mkdir -p "$SITE" /etc/imaan
cp -r public_html laravel "$SITE/"
cp env.production "$SITE/laravel/.env"
chown -R root:imaan "$SITE/laravel"; chown -R root:root "$SITE/public_html"
chmod -R u=rwX,g=rX,o= "$SITE/laravel"; chmod -R a+rX "$SITE/public_html"; chmod 755 "$SITE"
chown -R imaan:imaan "$SITE"/laravel/{storage,bootstrap/cache}

# No password exists: MySQL lets in only the Linux user "imaan", and only to this one database.
PLUGIN=auth_socket; mysql -N -e 'select version()' | grep -qi mariadb && PLUGIN=unix_socket
mysql -e "CREATE DATABASE $DB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER 'imaan'@'localhost' IDENTIFIED WITH $PLUGIN;
  GRANT ALL ON $DB.* TO 'imaan'@'localhost';"
KEY="base64:$(openssl rand -base64 32)"
sed -i "s#^APP_KEY=.*#APP_KEY=$KEY#" "$SITE/laravel/.env"
run() { runuser -u imaan -- php8.4 "$SITE/laravel/artisan" "$@"; }
run package:discover
run migrate --force
gunzip -c data.sql.gz | mysql "$DB"
run config:cache; run route:cache

cp php-fpm.conf /etc/imaan/; cp imaan-php.service /etc/systemd/system/
systemctl daemon-reload; systemctl enable --now imaan-php
cp nginx.conf /etc/nginx/sites-available/imaanrising.conf
ln -s ../sites-available/imaanrising.conf /etc/nginx/sites-enabled/imaanrising.conf
nginx -t || { rm /etc/nginx/sites-enabled/imaanrising.conf; echo "nginx refused the new file; it is switched off again"; exit 1; }
systemctl reload nginx
sleep 1
curl -fsS -H 'Host: imaanrising.cloud' http://127.0.0.1/api/health; echo
echo "Ready. Next: DNS to this server, then certbot --nginx -d imaanrising.cloud -d www.imaanrising.cloud"
