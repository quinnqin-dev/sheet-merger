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

Connect only `quinnqin-dev/sheet-merger` to the existing Cloudflare account, after account/repository authorization. Use Worker name `sheet-merger`, repository root `/`, production branch `main`, build command `npm --prefix frontend ci`, and deploy command `npm run deploy`. Cloudflare's dependency installation must install root development dependencies, including Wrangler. The Wrangler build command then creates the static application. No production environment secret is required by the application.

The eventual public URL must be confirmed from a successful deployment; a planned hostname is not deployment evidence. Keep the existing Render service and public links until the Cloudflare production flow is verified.

## Browser data and cutover

IndexedDB, service workers and saved files are scoped to the site origin. A new Cloudflare address does not inherit the old Render browser workspace.

1. On the old site, export the rule library or full workspace backup as needed. Keep original spreadsheets separately; they are not included in a workspace backup.
2. On the new site, import the backup, reselect originals when prompted, and confirm mappings. Download important results before leaving the old site. Version-comparison state is temporary and excluded from merge-workspace backups.
3. Verify merge, keyed comparison, XLSX downloads, reload/closed-tab restore and offline use on the actual Cloudflare origin. Confirm security headers and the service worker's MIME type/cache policy.
4. Update maintained app/documentation/portfolio links only after verification. Published promotional videos and historical release descriptions are separate records.
5. Retire Render only after the destination and any user data transition are confirmed. Preserve rollback information; never remove browser data automatically.

## Migration status

Cloudflare configuration and deployment tooling are prepared locally. Cloudflare/GitHub connection authorization, production deployment, live verification, public-link updates and Render retirement are pending. This document does not claim the migration is complete.

Local verification on 2026-11-16 passed three Chromium flows against the Cloudflare runtime: immediate keyed comparison, offline merge/export with closed-tab restoration, and full backup/restore with original-file relinking. The homepage rewrite, direct index, service-worker MIME type, security headers and cache rules were checked. The deployment-tool dependency audit reports zero vulnerabilities. Actual production-origin checks remain required after deployment.
