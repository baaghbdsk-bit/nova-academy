# Deploying NOVA Academy

NOVA Academy is now **fully static**. Python runs in the browser via [Pyodide](https://pyodide.org) (WebAssembly), so there is no backend and no Python install required. The whole app deploys to Cloudflare Pages (or any static host) as-is.

## Deploy to Cloudflare Pages

```bash
npx wrangler pages deploy public --project-name nova-academy
```

Or via the dashboard: Pages → Create → Connect to Git → pick the repo → Framework preset **None**, output dir `public`, no build command.

The app loads Pyodide (~10 MB) on first run of the Lab and caches it. Subsequent runs are instant. The `nova` module and `fastapi_lite` are served as static files from `/vendor/`.

## Live model calls (optional)

The "Live model" panel in the Lab calls `/api/live`, which requires a backend. On a fully static deploy it shows a friendly "no backend reachable" message. To enable it, host the small Node backend (Render/Railway/Fly, `npm start`) and point the site at it:

```js
localStorage.setItem('nova.apiBase', 'https://your-backend-url');
location.reload();
```

## Local development

```bash
npm start          # serves http://localhost:4173
$env:PORT = 4174; npm start   # alternate port
```

Python must be on PATH (`python` or `python3`) for the local backend runner. Check with `GET /api/health`. On Cloudflare, Python runs in the browser and `GET /api/health` is not available.
