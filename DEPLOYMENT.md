# Cloudflare static deployment

Sheet Merger is a browser-only application. Deploy only `frontend/dist`; do not upload the repository, `promo/`, source spreadsheets, the retained Python backend or local state.

## Reproducible setup

From the repository root, use Node.js 22.18 or newer:

```sh
npm ci
npm --prefix frontend ci
npm run dev:cloudflare
```

The local Cloudflare runtime listens on `http://127.0.0.1:4180`. The root lockfile pins deployment tooling separately from the frontend dependencies. Wrangler watches frontend sources/public files and shared locales, not promotional media.

For an authenticated deployment:

```sh
npx wrangler login
npm run deploy
```

Complete Cloudflare's official browser authorization privately. Do not paste tokens into source, chat or command arguments. `wrangler.jsonc` builds the application and deploys its assets without an application Worker, database or storage binding. `html_handling: none` keeps `/index.html` available; `frontend/public/_redirects` rewrites `/` to it with HTTP 200 for the existing offline service worker. `frontend/public/_headers` carries security and caching rules into the build.

## Git-connected management

Connect only `quinnqin-dev/sheet-merger` to the existing Cloudflare account, after account/repository authorization. Use Worker name `sheet-merger`, repository root `/`, production branch `main`, build variable `SKIP_DEPENDENCY_INSTALL=1`, build command `npm ci && npm --prefix frontend ci`, and deploy command `npm run deploy`. The explicit build command installs root development dependencies, including Wrangler, and frontend dependencies; automatic dependency detection is disabled to avoid installing the retained Python backend. The Wrangler build command then creates the static application. No production environment secret is required by the application.

The eventual public URL must be confirmed from a successful deployment; a planned hostname is not deployment evidence. Keep the existing Render service and public links until the Cloudflare production flow is verified.

## Browser data and cutover

IndexedDB, service workers and saved files are scoped to the site origin. A new Cloudflare address does not inherit the old Render browser workspace.

1. On the old site, export the rule library or full workspace backup as needed. Keep original spreadsheets separately; they are not included in a workspace backup.
2. On the new site, import the backup, reselect originals when prompted, and confirm mappings. Download important results before leaving the old site. Version-comparison state is temporary and excluded from merge-workspace backups.
3. Verify merge, keyed comparison, XLSX downloads, reload/closed-tab restore and offline use on the actual Cloudflare origin. Confirm security headers and the service worker's MIME type/cache policy.
4. Update maintained app/documentation/portfolio links only after verification. Published promotional videos and historical release descriptions are separate records.
5. Retire Render only after the destination and any user data transition are confirmed. Preserve rollback information; never remove browser data automatically.

## Migration status

Cloudflare deployment is live at https://sheet-merger.quinn-qin.workers.dev/ and connected to `quinnqin-dev/sheet-merger`, production branch `main`. The first successful build used commit `c4eb7b5` and Cloudflare version `ecb1e8b3-75da-49ba-9eb1-ed3e86b0e2c3`. The same three Chromium regression flows also passed against the actual public origin. Build settings now explicitly install only Node dependencies and skip automatic Python installation.

Render auto-deploy is Off. The old site remains temporarily available for users to export origin-local browser data; no user workspace was read or automatically migrated. It is a recovery/migration entry, not the current production deployment target. Final suspension/deletion is deferred until data export is confirmed. Promotional materials and historical records remain intact.

Local verification on 2026-11-16 passed three Chromium flows against the Cloudflare runtime: immediate keyed comparison, offline merge/export with closed-tab restoration, and full backup/restore with original-file relinking. The homepage rewrite, direct index, service-worker MIME type, security headers and cache rules were checked. The deployment-tool dependency audit reports zero vulnerabilities. These three flows and HTTP security/cache headers were also verified on the production Cloudflare origin after deployment.
