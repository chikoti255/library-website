# Deployment

The library website runs as a three-container stack behind the existing nginx
on the LIBIS production VM, served at **http://192.168.13.249/library**.

> **This box is shared.** `192.168.13.249` is `repository.udsm.ac.tz`, which
> also runs the DSpace institutional repository (nginx `/` → port 4000,
> `/server` → port 8080) and the LIBIS portal (`/libis` → port 8081). Nothing
> in this deployment touches either: it takes port **8082**, bound to
> `127.0.0.1`, and adds a single `location /library/` to the existing nginx
> server block.

## How it fits together

```
browser → host nginx :80  ── /            → :4000   DSpace UI      (existing)
                          ── /server      → :8080   DSpace REST    (existing)
                          ── /libis/      → :8081   LIBIS portal   (existing)
                          ── /library/    → :8082   this app       (new)
                                              │
                                    library-web (nginx)
                                       ├── /library/assets/*   static bundle
                                       ├── /library/storage/*  uploads (ro volume)
                                       ├── /library/api/*  ──FastCGI──→ library-api (php-fpm)
                                       └── /library/*          SPA fallback
                                                                      │
                                                              library-db (postgres 16)
```

The host nginx passes the URI through **unrewritten**. The container serves the
`/library` prefix itself, which keeps Laravel aware of its real public URL, so
pagination links and uploaded-media URLs come out correct without rewriting.

### The sub-path is baked in at build time

`/library` is compiled into the frontend bundle — asset URLs, the React Router
basename and the axios `baseURL` all derive from Vite's `base`. Three values
must agree, and changing the path means **rebuilding the web image**:

| Where | Value |
|---|---|
| `VITE_BASE_PATH` (web image build arg) | `/library/` |
| `API_PREFIX` (api container env) | `library/api` |
| `APP_URL` (api container env) | `http://192.168.13.249/library` |

`API_PREFIX` is read in `api/bootstrap/app.php` with `getenv()` — that file runs
before Laravel loads `.env`, so only real process environment variables are
visible. The php-fpm pool therefore sets `clear_env = no`.

## One-time server setup

Steps 1–3 need `sudo` on the VM; step 2 needs a GitHub admin token for the repo.

### 1. Create the environment file

```bash
ssh libis-prod
mkdir -p ~/library && cd ~/library
# copy .env.prod.example from the repo, then:
cp .env.prod.example .env.prod
chmod 600 .env.prod
```

Fill in `.env.prod`:

```bash
# a long random database password
openssl rand -base64 32

# a stable Laravel key — generate ONCE and keep it, changing it invalidates
# existing encrypted values and sessions
docker run --rm --entrypoint php ghcr.io/<owner>/library-api:latest \
  artisan key:generate --show
```

### 2. Register a self-hosted runner for this repository

The runner already on the box (`~/actions-runner`) is registered to
`chikoti255/office-mis` and **cannot be shared** — a runner belongs to one
repository. Install a second one in its own directory:

```bash
ssh libis-prod
mkdir -p ~/actions-runner-library && cd ~/actions-runner-library
curl -o actions-runner.tar.gz -L \
  https://github.com/actions/runner/releases/download/v2.321.0/actions-runner-linux-x64-2.321.0.tar.gz
tar xzf actions-runner.tar.gz

# Token from: repo → Settings → Actions → Runners → New self-hosted runner
./config.sh --url https://github.com/<owner>/<repo> \
            --token <REGISTRATION_TOKEN> \
            --name libis-prod-library \
            --labels library-prod \
            --work _work

sudo ./svc.sh install libis
sudo ./svc.sh start
```

The `library-prod` label is what `runs-on: [self-hosted, library-prod]` in the
workflow targets. The runner user must be in the `docker` group:

```bash
sudo usermod -aG docker libis   # then restart the runner service
```

### 3. Wire up nginx

```bash
# from a checkout of this repo on the VM
sudo cp deploy/nginx-library-host.conf /etc/nginx/snippets/library.conf
sudo nano /etc/nginx/sites-available/default
```

Add one line **inside** the existing `server { ... }` block, next to the
`include /etc/nginx/snippets/libis.conf;` line that is already there:

```nginx
include /etc/nginx/snippets/library.conf;
```

Then, always testing before reloading:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

`nginx -t` failing means the config is rejected and the reload is skipped —
DSpace and LIBIS keep serving off the old config.

### 4. Optional: point the workflow at a different env-file path

The deploy job defaults to `/home/libis/library/.env.prod`. To change it, set a
repository variable (Settings → Secrets and variables → Actions → Variables):

```
LIBRARY_ENV_FILE = /path/to/.env.prod
```

## Deploying

Push to `main`. The workflow (`.github/workflows/deploy.yml`) then:

1. **checks** — lints and type-checks the frontend, builds it with the
   production sub-path, and runs the PHP test suite. Runs for every push and PR.
2. **build** — builds both images and pushes them to GHCR tagged with the commit
   SHA and `latest`. `main` only.
3. **deploy** — on the self-hosted runner: pulls the SHA-tagged images, restarts
   the stack, and smoke-tests `/library/` and `/library/api/public/en/config`.
   If the smoke test fails it **rolls back** to the previously running tag.

Pull requests run step 1 only, so a branch can never reach the server.

### Deploying by hand

```bash
ssh libis-prod
cd ~/library   # a checkout of this repo, with .env.prod alongside
IMAGE_TAG=<sha-or-latest> docker compose -f docker-compose.prod.yml \
  --env-file .env.prod up -d
```

### Rolling back by hand

```bash
IMAGE_TAG=<known-good-sha> docker compose -f docker-compose.prod.yml \
  --env-file .env.prod up -d
```

Database volumes (`library_pgdata`, `library_storage`) are independent of the
image tag, so a rollback keeps the data. Note that a rollback does **not**
reverse a migration — see the caveat below.

## Operations

```bash
docker compose -f docker-compose.prod.yml ps          # status
docker logs -f library-api                            # app logs
docker logs -f library-web                            # nginx logs
docker compose -f docker-compose.prod.yml --env-file .env.prod restart api
```

Migrations and the (idempotent) demo seed run automatically in the API
container's entrypoint on every start. Set `SEED_DEMO_DATA=false` in
`.env.prod` once the site holds real content.

### Backups

The stack does **not** currently back itself up — unlike the LIBIS stack next to
it, which runs a nightly `pg_dump`. For an evaluation deployment that is
probably fine; before any real content goes in, take a dump:

```bash
docker exec library-db pg_dump -U library -Fc library > library-$(date +%F).dump
```

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `502` on `/library/` | Stack is down or on the wrong port. Check `docker compose ps` and that `WEB_PORT` matches the snippet's `proxy_pass`. |
| `404` on every `/library/api/*` | `API_PREFIX` does not match the path the container receives. It must be `library/api`. |
| Assets 404, blank page | Web image built with the wrong `VITE_BASE_PATH`. Rebuild — this is compiled in, not configurable at run time. |
| `500` on API, blank response | `APP_KEY` unset or malformed in `.env.prod`. |
| Redirect loop or wrong host on `/library` | Host nginx `proxy_pass` has a trailing slash (it must not). |
| Uploads 404 | The `storage` volume is not mounted into `library-web`, or the API never wrote there. |

### A note on the rest of the box

If **`/` (DSpace) returns 502**, that is unrelated to this stack: nginx proxies
`/` to port 4000 and the DSpace Angular UI is not listening. It was already in
that state before this deployment existed. Check whatever supervises DSpace on
the host — nothing in `docker compose ps` for this project will show it.

## Caveats

- **`migrate --force` runs on every container start.** A rollback to an older
  image does not undo a migration that has already run. For destructive schema
  changes, take a dump first.
- **Test coverage is effectively zero.** The suite is the two stock Laravel
  example tests, so a green `checks` job proves the code compiles and boots — 
  not that it behaves correctly.
- **No HTTPS.** The site is served over plain HTTP on a private address, and
  admin login tokens cross the network in the clear. Acceptable on a trusted
  LAN for an evaluation; not acceptable for public or credentialed production
  use.
