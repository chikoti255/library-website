#!/bin/sh
# Container start-up for the Laravel API.
#
# Runs on every container start (not just the first), so every step here must
# be safe to repeat.
set -eu

echo "[entrypoint] starting api container"

# ---- 1. Wait for Postgres ---------------------------------------------
# Compose's depends_on/service_healthy already gates this, but a database can
# also restart underneath a running app; failing fast with a clear message
# beats a stack trace from the first migration.
echo "[entrypoint] waiting for database at ${DB_HOST}:${DB_PORT}"
i=0
until php -r '
    $c = @fsockopen(getenv("DB_HOST"), (int) getenv("DB_PORT"), $e, $s, 3);
    exit($c ? 0 : 1);
' 2>/dev/null; do
    i=$((i + 1))
    if [ "$i" -ge 30 ]; then
        echo "[entrypoint] ERROR: database unreachable after 60s" >&2
        exit 1
    fi
    sleep 2
done
echo "[entrypoint] database is reachable"

# ---- 2. Writable paths -------------------------------------------------
# storage/app/public is a named volume, so it mounts in root-owned on first
# boot and the FPM workers (www-data) could not write uploads to it.
chown -R www-data:www-data storage bootstrap/cache
chmod -R u+rwX storage bootstrap/cache

# ---- 3. Schema ---------------------------------------------------------
echo "[entrypoint] running migrations"
php artisan migrate --force --no-interaction

# The seeder is written with firstOrCreate throughout, so it is idempotent and
# safe on redeploys. It provides the demo organisation and the admin/editor
# logins that the evaluation depends on.
if [ "${SEED_DEMO_DATA:-false}" = "true" ]; then
    echo "[entrypoint] seeding demo data"
    php artisan db:seed --force --no-interaction
fi

# storage:link lets Laravel generate /storage/... URLs consistently. The web
# container serves those files directly off the shared volume.
php artisan storage:link --force || true

# ---- 4. Caches ---------------------------------------------------------
# Built at run time, not build time: these bake in environment values, which
# only exist once Compose has started the container.
echo "[entrypoint] rebuilding caches"
php artisan config:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "[entrypoint] handing off to: $*"
exec "$@"
