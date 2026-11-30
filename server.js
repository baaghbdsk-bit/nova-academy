/**
 * NOVA Academy — local server.
 * Zero dependencies. Serves the app and safely runs learner Python in a
 * throwaway temp directory with a small offline "nova" helper module.
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const PORT = Number(process.env.PORT || 4173);
const HOST = '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');
const PYTHON = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const RUN_TIMEOUT_MS = 9000;
const MAX_OUTPUT = 24000;
const MAX_CODE = 40000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/* ----------------------------------------------------------------------------
 * The offline "nova" helper module injected into every code run.
 * It gives learners a deterministic, dependency-free stand-in for an LLM so
 * exercises about prompting, embeddings, RAG and agent loops actually run.
 * -------------------------------------------------------------------------- */
const NOVA_MODULE = String.raw`
"""nova — a tiny offline stand-in for an LLM + embeddings.
Deterministic on purpose, so exercises give the same result every time.
Swap in a real API later; the shape of the calls is the same.
"""
from __future__ import annotations
import hashlib
import json
import math
import re
from dataclasses import dataclass, field

__all__ = ["chat", "complete", "embed", "cosine", "Message", "Response", "ToolCall"]

_WORDS = re.compile(r"[a-z0-9']+")

_STOP = set("""a an the is are was were be been being of to in on for with at by from and
or but if then than that this these those i you he she it we they my your our their me us
them do does did how what when where why who which can could should would will just very so
not no yes about into over under""".split())

# A tiny synonym map so the offline model behaves like a semantic model for the
# examples in this course. A real embedding model learns these relationships.
_SYN = {
    "return": "refund", "returns": "refund", "returned": "refund",
    "refund": "refund", "refunds": "refund", "send": "refund", "back": "refund",
    "deploy": "deploy", "deployment": "deploy", "deploys": "deploy",
    "release": "deploy", "ship": "deploy", "rollback": "deploy",
    "key": "key", "keys": "key", "credential": "key", "credentials": "key",
    "rotate": "rotate", "rotation": "rotate",
    "database": "database", "db": "database", "reset": "reset", "staging": "staging",
    "shipping": "shipping", "shipment": "shipping", "delivery": "shipping",
    "deliver": "shipping", "arrive": "shipping",
    "support": "support", "help": "support", "contact": "support",
    "cost": "price", "costs": "price", "price": "price", "pricing": "price",
    "dollar": "price", "dollars": "price",
    "limit": "limit", "limits": "limit", "requests": "request", "request": "request",
    "free": "free", "plan": "plan", "pro": "pro",
}

def _tokens(text: str):
    out = []
    for tok in _WORDS.findall((text or "").lower()):
        if tok in _STOP:
            continue
        tok = _SYN.get(tok, tok)
        if len(tok) > 3 and tok.endswith("s"):
            tok = tok[:-1]
        out.append(tok)
    return out


@dataclass
class ToolCall:
    name: str
    arguments: dict
    id: str = "call_1"

@dataclass
class Message:
    role: str
    content: str

@dataclass
class Response:
    content: str
    tool_calls: list = field(default_factory=list)
    usage: dict = field(default_factory=lambda: {"input_tokens": 0, "output_tokens": 0})
    def __str__(self):
        return self.content

_CANNED = {
    "hello": "Hey! I'm NOVA, your offline practice model. I only know a few tricks, but the plumbing is real.",
    "capital": "The capital of France is Paris.",
    "weather": "I can't see live weather without a tool. Give me a get_weather(city) tool and I'll call it.",
    "math": "I'm unreliable at arithmetic. A calculator tool is the honest answer.",
    "json": '{"status": "ok", "answer": 42}',
    "plan": "1) Understand the task. 2) Pick a tool. 3) Observe the result. 4) Repeat or answer.",
}

def complete(prompt: str, temperature: float = 0.7, system: str | None = None) -> str:
    """Return a short canned reply chosen by keyword. Deterministic."""
    text = (prompt or "").lower()
    for key, reply in _CANNED.items():
        if key in text:
            return reply
    if system and "json" in system.lower():
        return '{"ok": true, "echo": ' + json.dumps(prompt[:60]) + '}'
    return f"[offline-nova] You said: {prompt.strip()[:120]!r}. Add a real API key to get a live model."

def chat(messages, tools=None, temperature: float = 0.7) -> Response:
    """Very small mock of a chat completion.

    If tools are supplied AND the last user message mentions a tool name,
    return a ToolCall so learners can practise the tool loop.
    """
    msgs = []
    for m in messages or []:
        if isinstance(m, dict):
            msgs.append(Message(m.get("role", "user"), m.get("content", "")))
        else:
            msgs.append(Message(getattr(m, "role", "user"), getattr(m, "content", "")))
    last = next((m for m in reversed(msgs) if m.role == "user"), Message("user", ""))
    text = last.content.lower()
    tool_results = [m for m in msgs if m.role == "tool"]

    if tools and not tool_results:
        names = []
        for t in tools:
            if isinstance(t, dict):
                names.append(t.get("name") or t.get("function", {}).get("name", ""))
            else:
                names.append(getattr(t, "name", ""))
        for name in names:
            if name and name.lower().replace("_", " ") in text.replace("_", " "):
                args = {}
                nums = re.findall(r"-?\d+(?:\.\d+)?", text)
                if nums:
                    args["a"], args["b"] = float(nums[0]), float(nums[-1]) if len(nums) > 1 else 0.0
                city = re.search(r"(?:in|for|at)\s+([a-z][a-z\s]{1,20})", text)
                if city:
                    args["city"] = city.group(1).strip().title()
                return Response(
                    content="",
                    tool_calls=[ToolCall(name=name, arguments=args)],
                    usage={"input_tokens": len(text.split()), "output_tokens": 0},
                )

    if tool_results:
        result = tool_results[-1].content
        reply = f"Using the tool result, the answer is: {result}"
    else:
        reply = complete(last.content, temperature=temperature)
    return Response(content=reply, usage={"input_tokens": len(text.split()), "output_tokens": len(reply.split())})

def embed(text: str, dim: int = 256) -> list[float]:
    """Hash-based bag-of-words embedding with stopword removal + a tiny synonym
    map. Similar text -> similar vector. Deterministic, dependency-free."""
    vec = [0.0] * dim
    for tok in _tokens(text or ""):
        h = int(hashlib.md5(tok.encode()).hexdigest(), 16)
        idx = h % dim
        sign = 1.0 if (h >> 8) % 2 == 0 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]

def cosine(a, b) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)
`;

/* Offline stand-in for FastAPI, with the same shape as the real library. */
const FASTAPI_MODULE = `
import inspect

class HTTPException(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(str(detail))

class BaseModel:
    def __init__(self, **data):
        fields = getattr(type(self), "__annotations__", {})
        missing = [k for k in fields if k not in data]
        if missing:
            raise HTTPException(422, "missing field: " + ", ".join(missing))
        for key, value in data.items():
            if key not in fields:
                continue
            expected = fields[key]
            if expected is str and not isinstance(value, str):
                raise HTTPException(422, key + " must be a string")
            if expected is int and not isinstance(value, int):
                raise HTTPException(422, key + " must be an integer")
            setattr(self, key, value)

class Response:
    def __init__(self, status_code: int, payload):
        self.status_code = status_code
        self._payload = payload
        self.text = str(payload)
    def json(self):
        return self._payload

class FastAPI:
    def __init__(self):
        self.routes = {}
    def post(self, path):
        def decorator(fn):
            self.routes[("POST", path)] = fn
            return fn
        return decorator
    def get(self, path):
        def decorator(fn):
            self.routes[("GET", path)] = fn
            return fn
        return decorator

class TestClient:
    def __init__(self, app):
        self.app = app
    def request(self, method, path, payload=None):
        fn = self.app.routes.get((method, path))
        if fn is None:
            return Response(404, {"detail": "not found"})
        try:
            if payload is None:
                result = fn()
            else:
                params = list(inspect.signature(fn).parameters.values())
                model = params[0].annotation if params else None
                if isinstance(model, type) and issubclass(model, BaseModel):
                    result = fn(model(**payload))
                else:
                    result = fn(**payload)
            return Response(200, result)
        except HTTPException as exc:
            return Response(exc.status_code, {"detail": exc.detail})
        except Exception as exc:
            return Response(500, {"detail": str(exc)})
    def post(self, path, json=None):
        return self.request("POST", path, json)
    def get(self, path):
        return self.request("GET", path)
`;

/* ------------------------------- helpers ---------------------------------- */

function send(res, status, body, headers = {}) {
  const payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(payload);
}

function readBody(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function callLiveModel({ baseUrl, key, model, messages }) {
  const endpoint = String(baseUrl || '').replace(/\/$/, '') + '/chat/completions';
  if (!endpoint.startsWith('https://')) return { ok: false, error: 'Endpoint must use https://' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, messages }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, error: data?.error?.message || `HTTP ${res.status}` };
    return {
      ok: true,
      content: data?.choices?.[0]?.message?.content ?? '',
      usage: data?.usage ?? null,
    };
  } catch (err) {
    return { ok: false, error: err.name === 'AbortError' ? 'Request timed out' : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

async function safeStatic(reqPath, res) {
  const clean = decodeURIComponent(reqPath.split('?')[0]);
  let rel = clean === '/' ? '/index.html' : clean;
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden');
  try {
    const stat = await fsp.stat(filePath);
    if (stat.isDirectory()) return send(res, 404, 'Not found');
    const ext = path.extname(filePath).toLowerCase();
    const data = await fsp.readFile(filePath);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (rel.startsWith('/vendor/')) headers['Cache-Control'] = 'public, max-age=604800, immutable';
    send(res, 200, data, headers);
  } catch {
    send(res, 404, 'Not found');
  }
}

function runPython(code) {
  return new Promise(async (resolve) => {
    const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'nova-run-'));
    const file = path.join(dir, 'main.py');
    try {
      await fsp.writeFile(path.join(dir, 'nova.py'), NOVA_MODULE, 'utf8');
      await fsp.writeFile(path.join(dir, 'fastapi_lite.py'), FASTAPI_MODULE, 'utf8');
      await fsp.writeFile(file, code, 'utf8');

      const started = Date.now();
      const child = spawn(PYTHON, ['-B', '-s', 'main.py'], {
        cwd: dir,
        env: {
          PATH: process.env.PATH,
          PYTHONIOENCODING: 'utf-8',
          PYTHONUTF8: '1',
          NOVA_SANDBOX: '1',
        },
        windowsHide: true,
      });

      let stdout = '';
      let stderr = '';
      let killed = false;
      let settled = false;

      const cap = (s) => (s.length > MAX_OUTPUT ? s.slice(0, MAX_OUTPUT) + '\n… output truncated …' : s);

      const timer = setTimeout(() => {
        killed = true;
        try {
          if (process.platform === 'win32') {
            spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
          } else {
            child.kill('SIGKILL');
          }
        } catch {}
      }, RUN_TIMEOUT_MS);

      child.stdout.on('data', (d) => (stdout += d.toString('utf8')));
      child.stderr.on('data', (d) => (stderr += d.toString('utf8')));

      const finish = (codeNum) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          ok: codeNum === 0 && !killed,
          stdout: cap(stdout),
          stderr: cap(stderr),
          exitCode: killed ? 124 : codeNum,
          timedOut: killed,
          ms: Date.now() - started,
        });
      };

      child.on('error', (err) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve({ ok: false, stdout: '', stderr: 'Could not start Python: ' + err.message, exitCode: 127, ms: 0 });
        }
      });
      child.on('close', (codeNum) => finish(codeNum));
    } catch (err) {
      resolve({ ok: false, stdout: '', stderr: String(err && err.message), exitCode: 1, ms: 0 });
    } finally {
      setTimeout(() => fsp.rm(dir, { recursive: true, force: true }).catch(() => {}), 500);
    }
  });
}

/* -------------------------------- server ---------------------------------- */

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';

  if (req.method === 'GET' && url === '/api/health') {
    return send(res, 200, { ok: true, python: PYTHON, platform: process.platform });
  }

  if (req.method === 'POST' && url === '/api/run') {
    try {
      const raw = await readBody(req);
      const { code } = JSON.parse(raw || '{}');
      if (typeof code !== 'string' || !code.trim()) {
        return send(res, 400, { ok: false, stdout: '', stderr: 'No code provided.', exitCode: 2, ms: 0 });
      }
      if (code.length > MAX_CODE) {
        return send(res, 413, { ok: false, stdout: '', stderr: 'Code too long.', exitCode: 2, ms: 0 });
      }
      const result = await runPython(code);
      return send(res, 200, result, { 'Content-Type': 'application/json; charset=utf-8' });
    } catch (err) {
      return send(res, 400, { ok: false, stdout: '', stderr: String(err && err.message), exitCode: 2, ms: 0 });
    }
  }

  if (req.method === 'POST' && url === '/api/live') {
    try {
      const raw = await readBody(req);
      const { baseUrl, key, model, messages } = JSON.parse(raw || '{}');
      if (typeof key !== 'string' || !key.trim()) {
        return send(res, 400, { ok: false, error: 'No API key provided.' });
      }
      if (!Array.isArray(messages) || messages.length > 50 || !messages.every((m) => m && typeof m.role === 'string' && typeof m.content === 'string')) {
        return send(res, 400, { ok: false, error: 'Invalid messages.' });
      }
      const result = await callLiveModel({ baseUrl, key, model: model || 'gpt-4o-mini', messages });
      return send(res, 200, result);
    } catch (err) {
      return send(res, 400, { ok: false, error: String(err?.message || err) });
    }
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return safeStatic(url, res);
  }

  send(res, 405, 'Method not allowed');
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  \x1b[36m╔══════════════════════════════════════════╗\x1b[0m');
  console.log('  \x1b[36m║\x1b[0m   \x1b[1mNOVA ACADEMY\x1b[0m  ·  agentic AI, step by step  \x1b[36m║\x1b[0m');
  console.log('  \x1b[36m╚══════════════════════════════════════════╝\x1b[0m');
  console.log('');
  console.log('  →  \x1b[1mhttp://localhost:' + PORT + '\x1b[0m');
  console.log('  Python runner: ' + PYTHON + '  ·  press Ctrl+C to stop');
  console.log('');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('\n  Port ' + PORT + ' is busy. Try: set PORT=4174 && npm start\n');
  } else {
    console.error(err);
  }
  process.exit(1);
});
