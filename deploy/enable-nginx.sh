#!/bin/bash
# One-time host setup: route /library/ on the host nginx to the library stack.
#
# Idempotent — safe to re-run. Must be run as root:
#     sudo bash /home/libis/library/deploy/enable-nginx.sh
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/nginx-library-host.conf"
SNIPPET=/etc/nginx/snippets/library.conf
SITE=/etc/nginx/sites-available/default
ANCHOR='include /etc/nginx/snippets/libis.conf;'
LINE='  include /etc/nginx/snippets/library.conf;'

[ "$(id -u)" -eq 0 ] || { echo "ERROR: run this with sudo" >&2; exit 1; }
[ -f "$SRC" ] || { echo "ERROR: $SRC not found" >&2; exit 1; }

install -m 644 "$SRC" "$SNIPPET"
echo "installed $SNIPPET"

if grep -qF 'snippets/library.conf' "$SITE"; then
    echo "include already present in $SITE - nothing to add"
else
    grep -qF "$ANCHOR" "$SITE" || {
        echo "ERROR: anchor line not found in $SITE. Add this inside the" >&2
        echo "       server block by hand instead:" >&2
        echo "       $LINE" >&2
        exit 1
    }

    BACKUP="$SITE.bak-$(date +%F-%H%M%S)"
    cp "$SITE" "$BACKUP"
    echo "backed up $SITE -> $BACKUP"

    # Insert our include on the line after the LIBIS one.
    #
    # Deliberately awk and not sed: in a sed replacement '&' means "the whole
    # match", and escaping it through a shell double-quoted string is easy to
    # get wrong. An earlier version of this script did exactly that and
    # replaced the LIBIS include with a literal '&', producing a config that
    # nginx refused to load.
    TMP="$(mktemp)"
    awk -v line="$LINE" -v anchor="$ANCHOR" '
        { print }
        index($0, anchor) && !inserted { print line; inserted = 1 }
    ' "$SITE" > "$TMP"

    # Both includes must survive. Restore and abort if anything looks off.
    if [ "$(grep -cF 'snippets/libis.conf' "$TMP")" -ne 1 ] ||
       [ "$(grep -cF 'snippets/library.conf' "$TMP")" -ne 1 ]; then
        rm -f "$TMP"
        echo "ERROR: edit produced an unexpected result; $SITE left untouched" >&2
        exit 1
    fi

    cat "$TMP" > "$SITE"      # preserves the original file's owner and mode
    rm -f "$TMP"
    echo "added include to $SITE"
fi

# If this fails the script aborts and nginx is never reloaded, so DSpace and
# LIBIS keep serving off the running config.
nginx -t
systemctl reload nginx
echo "nginx reloaded"

echo
printf "public  /library/      -> "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/library/
printf "public  /library/api   -> "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/library/api/public/en/config
printf "LIBIS   /libis/        -> "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/libis/
printf "DSpace  /server        -> "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/server
