/* ==========================================================================
   In-browser Python runner via Pyodide (WebAssembly).
   Lets the whole app run on static hosts like Cloudflare Pages with no backend.
   ========================================================================== */

const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const MODULES = ['nova.py', 'fastapi_lite.py'];

let pyodidePromise = null;
let modulesLoaded = false;

async function loadPyodideRuntime() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    if (!window.loadPyodide) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = PYODIDE_INDEX + 'pyodide.js';
        s.onload = resolve;
        s.onerror = () => reject(new Error('Failed to load Pyodide'));
        document.head.appendChild(s);
      });
    }
    const pyodide = await window.loadPyodide({ indexURL: PYODIDE_INDEX });
    // Capture stdout/stderr.
    pyodide.setStdout({ batched: (msg) => { window.__novaStdout = (window.__novaStdout || '') + msg; } });
    pyodide.setStderr({ batched: (msg) => { window.__novaStderr = (window.__novaStderr || '') + msg; } });
    return pyodide;
  })();
  return pyodidePromise;
}

async function ensureModules(pyodide) {
  if (modulesLoaded) return;
  for (const name of MODULES) {
    const res = await fetch('/vendor/' + name);
    if (!res.ok) throw new Error('Could not load ' + name);
    const code = await res.text();
    pyodide.FS.writeFile(name, code);
  }
  await pyodide.runPythonAsync('import nova, fastapi_lite');
  modulesLoaded = true;
}

/**
 * Run Python code in the browser.
 * Returns the same shape as the old /api/run endpoint:
 * { ok, stdout, stderr, exitCode, timedOut, ms }
 */
export async function runPython(code) {
  const started = performance.now();
  window.__novaStdout = '';
  window.__novaStderr = '';
  let exitCode = 0;
  let ok = true;
  try {
    const pyodide = await loadPyodideRuntime();
    await ensureModules(pyodide);
    await pyodide.runPythonAsync(code);
  } catch (err) {
    ok = false;
    exitCode = 1;
    window.__novaStderr = (window.__novaStderr || '') + String(err && err.message ? err.message : err);
  }
  const ms = Math.round(performance.now() - started);
  return {
    ok,
    stdout: window.__novaStdout || '',
    stderr: window.__novaStderr || '',
    exitCode,
    timedOut: false,
    ms,
  };
}

export function pyodideReady() {
  return !!pyodidePromise;
}