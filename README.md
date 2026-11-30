# NOVA Academy

An interactive, zero-dependency learning app that takes you from **zero AI knowledge** to building agentic AI systems. You don't watch videos — you assemble an agent called NOVA, capability by capability, by running real Python in the browser.

Everything works offline. No API key, no account, no npm install, no database.

---

## Start here

```bash
cd "D:\Agentic ai"
npm start
```

Open **http://localhost:4173** in your browser. See `DEPLOY.md` for Cloudflare Pages + backend hosting. The app is a PWA: install it from the browser for offline access.

Requirements:
- **Node.js 18+** (tested on Node 26)
- **Python 3.8+** on your PATH (tested on Python 3.12)

Use a different port if 4173 is busy:

```bash
# Windows PowerShell
$env:PORT = 4174; npm start
```

Then open `http://localhost:4174`.

If Python is not found, set the environment variable before starting:

```bash
$env:PYTHON = "C:\Python312\python.exe"
npm start
```

---

## If you know nothing about AI — read this first

The course begins with **Act 00 · Foundations**, written for a complete beginner. It explains, in plain English and with runnable examples:

1. What an AI model actually is (autocomplete at scale) and what it is **not**
2. Tokens, context, and why length is the hidden cost in every AI app
3. The API round trip: request → endpoint → response, and what an API key is
4. Messages and roles (`system`, `user`, `assistant`, `tool`)
5. The Python data shapes agent code is made of: dicts, lists, JSON, functions, errors
6. A capstone: your first complete model call

Do not skip it. Every later act builds directly on those six lessons. If a term confuses you at any point, open the **Glossary** in the sidebar (or press `g`). It contains 58 plain-language definitions — token, embedding, RAG, agent, harness, guardrail, trace, p95, and everything else used in the course — with "why it matters" notes and the act where you'll meet it.

Keyboard shortcuts: `h` home · `p` path · `g` glossary · `l` lab · `r` review · `s` stats.

---

## Already know some of it? Skip ahead

Click **Choose what you know** on Home or Path. Tick the topics you have already learned — Python basics, Python for agents, HTTP/APIs and secrets, FastAPI, or AI/LLM basics — and those lessons are marked **SKIPPED**. Your path then starts at the first thing you don't know, and skipped lessons still count as prerequisites for later acts. You can reopen the selector any time and choose **Start from zero** to undo it.

Every lesson has a **My notes** drawer. Write in your own words, click **Insert code block** to add a fenced snippet, and the preview renders it with Python syntax highlighting. Notes save automatically per lesson.

## Curated videos

The **Videos** view (press `v`) holds 67 hand-picked YouTube walkthroughs — every ID verified against YouTube's oEmbed API — matched to the acts you are studying. Groups: Foundations, Tools & RAG, Agents & context, and Evals & shipping. Click a thumbnail to play it inside the app, or open it on YouTube. Most lessons also carry one or two short picks right inside the lesson page, so you never leave the path to find them. Start with 3Blue1Brown's 8-minute LLM explanation if you have never seen an AI explanation before.

The **Your first seven days** card on Home gives you a 45-minutes-a-day starter plan, automatically adjusted for lessons you skipped.

`fastapi_lite` is injected into every run, so the FastAPI lesson is actually runnable offline. It mirrors routes, `BaseModel`, `HTTPException`, `TestClient`, status codes and JSON responses. When you install real FastAPI, only the import line changes.

The **Lab** has an optional **Live model** panel. Paste an OpenAI-compatible base URL, model, and key, and the server makes one real `/chat/completions` call. The key is used for that request only — it is never written to disk or localStorage. Once every lesson is done, Home links to a **Portfolio brief** page with a certificate and a copyable README template.

The **Token Studio** (press `t`) runs the real `cl100k_base` BPE encoder — the same vocabulary GPT-4 and GPT-3.5 use — entirely in the browser. Paste a prompt, a chat history, or a document and see the exact token IDs, context-window usage, and cost, with no API key and no upload. Raw byte tokens (emoji, some scripts) render as hex.

For additional intuition, the Home page also links out to three external tools in a new tab: **Transformer Explainer** (poloclub.github.io/transformer-explainer), **Tiktokenizer**, and the **OpenAI tokenizer**.

---

## The path

Nine acts, 47 lessons, about **21 hours** of focused work. Each act wires one more part of NOVA's harness.

| Act | Name | What you build |
|-----|------|----------------|
| 00 | Foundations | Start from zero: models, tokens, APIs, messages, Python basics, HTTP/secrets, runnable FastAPI practice, and the Python that matters |
| 01 | Ignition | Runtime — the Python that matters, HTTP, retries, secrets |
| 02 | Voice | Language — next-token prediction, prompts, structured output |
| 03 | Hands | Tools — function calling, the tool loop, MCP, least privilege |
| 04 | Memory | Context — embeddings, RAG, compaction, stale memory |
| 05 | Mind | Agency — ReAct, planning, workflows vs agents, stop conditions |
| 06 | Crew | Multi-agent — supervisor pattern, context isolation, termination |
| 07 | Trust | Evals, safety, guardrails, traces, reliability, cost control |
| 08 | Launch | API boundary, streaming, durable execution, your portfolio project |

Every lesson is made of small "beats": short explanations, annotated code, interactive demos, a retrieval quiz, a Feynman-style "explain it back" prompt, and often a code challenge you must actually run. Capstone lessons gate completion until you pass their challenge.

---

## How the practice environment works

The server injects a deterministic offline Python module called `nova` into every run, so exercises behave like real model calls without an API key.

```python
import nova

reply = nova.chat([
    {"role": "system", "content": "You are a concise tutor."},
    {"role": "user", "content": "What is a token?"},
])
print(reply.content)       # the answer
print(reply.usage)         # {"input_tokens": ..., "output_tokens": ...}

vec = nova.embed("refunds are accepted within 30 days")
score = nova.cosine(vec, nova.embed("can I return it?"))
```

API surface:

| Function | Purpose |
|----------|---------|
| `nova.chat(messages, tools=None, temperature=0.7)` | Chat-style call; returns `Response(content, tool_calls, usage)` |
| `nova.complete(prompt, temperature=0.7, system=None)` | Plain string completion |
| `nova.embed(text, dim=256)` | 256-dim fake embedding with stopwords and synonyms |
| `nova.cosine(a, b)` | Cosine similarity between two vectors |

`nova.chat` returns a `ToolCall` when you pass tools and the user message mentions a tool name. After you append a `tool` result message, the next call returns a final answer. This lets you practise the full tool loop offline.

The server exposes:

- `GET /api/health` — health check
- `POST /api/run` — body `{"code": "..."}` → `{ok, stdout, stderr, exitCode, timedOut, ms}`
- `POST /api/live` — body `{baseUrl, key, model, messages}` → one OpenAI-compatible chat call; key is never stored

Injected modules: `nova.py` (offline model) and `fastapi_lite.py` (offline API-boundary stand-in).

Code runs in a temporary directory with a **9-second timeout**, capped output, and no user site-packages. It is a local learning sandbox, not a security boundary — don't run untrusted code from strangers.

When you're ready for a real model, replace `nova.chat(...)` with your provider's SDK. The message list, reply, and usage shape stay the same — that is the whole point of the harness.

---

## Learning design (why it feels different)

- **Evidence, not attendance.** XP comes from passing quizzes, code challenges, reviews, and lessons — not from clicking "next".
- **Retrieval before reveal.** Flashcards ask a question first; the answer only appears after you try. Reviews use expanding intervals (1, 3, 7, 16, 35 days).
- **Feynman prompts.** Many lessons ask you to explain the idea in your own words. Nothing is graded; writing it is the point.
- **Hint ladder.** Three escalating hints, recorded privately. No penalties, no hearts.
- **Proof of skill.** Completion cards list what you can now actually do.
- **No leaderboards, streaks-by-punishment, or dark patterns.** You get two streak freezes and an honest "nothing due" state.

Progress lives in `localStorage` under `nova.academy.v1`. Use **Stats → Reset all progress** to start over.

---

## Project structure

```
server.js                 Zero-dep HTTP server + injected Python mock module
public/
  index.html              App shell
  css/style.css           Design system
  js/
    app.js                Router, shell, home/path/glossary/lab/review/stats views
    engine.js             Lesson player, quizzes, challenges, demos, completion
    store.js              State, XP, levels, streak, quests, SM-2 reviews
    ui.js                 Icons, toasts, modals, confetti, progress orb
    demos.js              11 interactive widgets
    data/
      index.js            Aggregator, levels, 52 flashcards, achievements
      glossary.js         58 beginner-friendly definitions
      videos.js           67 verified YouTube picks
      act0.js … act8.js   47 lessons of curriculum content
```

---

## Troubleshooting

- **"Python not found"** — install Python or set `$env:PYTHON` as shown above.
- **Port already in use** — set `$env:PORT` to another value.
- **Lesson says "Answer to continue"** — quizzes must be answered before you can move on. Wrong answers are free; try again.
- **Capstone won't complete** — you must pass the code challenge in that lesson first. Read the checklist above the terminal.
- **Blank or stuck UI** — hard-refresh the page. If that fails, clear site data (this resets progress).
- **`(no output)` in the terminal** — means your code ran successfully and printed nothing.

---

## Note on content depth

This app was built for someone who is stuck after Python basics and does **not** yet know AI topics. Every technical term is defined on first use, every concept has a runnable example, and the glossary is always one click away. If something still feels too fast, the intended order is:

1. Act 00 in full
2. The Lab — load the "Hello, model" and "Tool loop" snippets and change them
3. Act 01 → Act 08 in order
4. The 52 flashcards in Review, daily, five minutes at a time

Build something of your own at the end of Act 08, and write down the numbers: eval score, cost, and p95 latency. That is what turns this course into a portfolio project.
