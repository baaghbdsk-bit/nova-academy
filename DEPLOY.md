# Deploying NOVA Academy

NOVA Academy has two parts:

1. **Static frontend** (HTML/CSS/JS) — deployable anywhere, including Cloudflare Pages.
2. **Small Node backend** (`server.js`) — serves the static files, runs Python via `/api/run`, and proxies `/api/live`. It needs a Node host with Python installed.

The Python runner cannot run on Cloudflare Workers/Pages (no Python runtime, no child processes). So you have two options.

## Option A — Frontend on Cloudflare Pages, backend on a free Node host (recommended)

This keeps everything working (runnable Python, live model calls) with zero code changes.

### 1. Deploy the backend (Render / Railway / Fly — free tier)

- Push the repo to GitHub.
- Create a new Web Service on Render (or Railway/Fly) from the repo.
- Build command: (none)  ·  Start command: `npm start`
- Render auto-detects Node. Python is pre-installed on Render's Node image; if not, add `apt-get install python3` in a build script.
- Note the public URL, e.g. `https://nova-academy-api.onrender.com`.

### 2. Deploy the frontend to Cloudflare Pages

- In Cloudflare Dashboard → Pages → Create → Connect to Git → pick the repo.
- Framework preset: **None**. Build command: (leave empty). Output directory: `public`.
- Deploy.

### 3. Point the frontend at the backend

In the browser console on your deployed site, run once:

```js
localStorage.setItem('nova.apiBase', 'https://nova-academy-api.onrender.com');
location.reload();
```

Or bake it in by editing `public/index.html` before deploying:

```html
<script>window.NOVA_API_BASE = 'https://nova-academy-api.onrender.com';</script>
```

The app reads `nova.apiBase` from localStorage (or `window.NOVA_API_BASE`) and prefixes all `/api/*` calls.

### 4. (Optional) Custom domain

Add your domain in Cloudflare Pages → Custom domains. Point the backend's CORS/origin as needed (the backend already sends permissive headers for the runner).

## Option B — Fully static on Cloudflare Pages (Pyodide)

To run Python entirely in the browser (no backend at all), replace `/api/run` with a [Pyodide](https://pyodide.org) loader. The `nova` module and `fastapi_lite` are pure Python and run fine in Pyodide. Trade-off: ~10 MB first-load and slower execution. This is a future upgrade; Option A is the supported path today.

## Local development

```bash
npm start          # serves http://localhost:4173
$env:PORT = 4174; npm start   # alternate port
```

Python must be on PATH (`python` or `python3`). Check with `GET /api/health`.
