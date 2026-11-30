/* NOVA Academy â€” app shell, router, and views. */

import { acts, allLessons, lessonById, totalMinutes, totalXp, flashcards, achievements, LEVELS } from './data/index.js';
import { glossary, glossaryCategories } from './data/glossary.js';
import { videoPicks, videoGroups } from './data/videos.js';
import { store, todayKey } from './store.js';
import { mountLesson } from './engine.js';
import { icon, esc, toast, confetti, modal, agentOrb, ring, fmtMinutes, fmtTime, fmtNum, dayLabel, copyText, apiUrl } from './ui.js';
import { runPython } from './pyodide-runner.js';
import { loadTokenizer, encode, visible, TOKEN_SAMPLES, TOKEN_MODELS } from './tokenizer.js';

const $ = (sel, root = document) => root.querySelector(sel);
const main = $('#main');
const sidebar = $('#sidebar');
const mobileNav = $('#mobileNav');

let lessonCleanup = null;
let currentRoute = 'home';

/* -------------------------------- helpers -------------------------------- */

function nav(name, arg) {
  location.hash = arg ? `#/${name}/${arg}` : `#/${name}`;
}

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [name, arg] = h.split('/');
  return { name: name || 'home', arg };
}

function actDoneCount(act) {
  return act.lessons.filter((l) => store.isComplete(l.id)).length;
}

function startedActs() {
  return acts.filter((a) => a.lessons.some((l) => store.isComplete(l.id))).length;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function userName() {
  return store.state.settings.name?.trim() || 'Operator';
}

function nextLessonSafe() {
  const l = store.nextLesson();
  if (l) return l;
  const incomplete = allLessons.find((x) => !store.isComplete(x.id));
  return incomplete || null;
}

/* --------------------------------- shell --------------------------------- */

const NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'path', label: 'Path', icon: 'map' },
  { id: 'glossary', label: 'Glossary', icon: 'book' },
  { id: 'videos', label: 'Videos', icon: 'play' },
  { id: 'tokens', label: 'Tokens', icon: 'hash' },
  { id: 'lab', label: 'Lab', icon: 'flask' },
  { id: 'review', label: 'Review', icon: 'refresh' },
  { id: 'stats', label: 'Stats', icon: 'chart' },
];

function renderShell() {
  const due = store.dueCards();
  const dueCount = due.due.length;
  const lvl = store.level;
  const overall = store.overall();

  sidebar.innerHTML = `
    <div class="brand">
      <div class="brand__mark">${brandMark()}</div>
      <div class="brand__text"><span class="brand__name">NOVA</span><span class="brand__sub">Academy</span></div>
    </div>
    <nav class="nav">
      ${NAV.map((n) => `
        <button class="nav__item ${currentRoute === n.id ? 'is-active' : ''}" data-nav="${n.id}">
          <span class="nav__icon">${icon(n.icon)}</span>
          <span class="nav__label">${n.label}</span>
          ${n.id === 'review' && dueCount ? `<span class="nav__badge">${dueCount}</span>` : ''}
        </button>`).join('')}
    </nav>
    <div class="sidebar__spacer"></div>
    <div class="sidebar__foot">
      <div class="sf__row"><span class="sf__level"><span class="lvl-dot"></span>Level ${lvl.index} Â· ${lvl.name}</span><b>${fmtNum(store.state.xp)} XP</b></div>
      <div class="progress progress--thin"><div class="progress__bar" style="width:${overall.pct}%"></div></div>
      <div class="sf__row"><span>${overall.done} of ${overall.total} lessons</span><span class="sf__streak">${icon('flame')} ${store.state.streak.current}</span></div>
    </div>`;

  mobileNav.innerHTML = NAV.map((n) => `
    <button class="${currentRoute === n.id ? 'is-active' : ''}" data-nav="${n.id}">
      ${icon(n.icon)}<span>${n.label}</span>
    </button>`).join('');

  sidebar.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => nav(b.dataset.nav)));
  mobileNav.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => nav(b.dataset.nav)));
}

function brandMark() {
  return `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="15" stroke="rgba(224,104,58,0.25)" stroke-width="1"/>
    <circle cx="20" cy="20" r="15" stroke="#e0683a" stroke-width="1.6" stroke-dasharray="30 65" stroke-linecap="round" transform="rotate(-40 20 20)"/>
    <circle cx="20" cy="20" r="6.5" fill="#e0683a"/>
    <circle cx="20" cy="20" r="2.6" fill="#2b150b"/>
    <circle cx="20" cy="5" r="1.8" fill="#8a9b6b"/>
    <circle cx="34" cy="26" r="1.8" fill="#b98a3e"/>
  </svg>`;
}

/* --------------------------------- home ---------------------------------- */

function viewHome() {
  const next = nextLessonSafe();
  const overall = store.overall();
  const lvl = store.level;
  const due = store.dueCards();
  const dueCount = due.due.length;
  const streak = store.state.streak;
  const totalTime = store.state.time.total;
  const q = store.state.quests;
  const reviewGoal = Math.min(3, q.reviews);
  const challengeCount = Object.values(store.state.challenges).filter((c) => c.passed).length;

  const heroLesson = next || allLessons[allLessons.length - 1];
  const heroAct = acts.find((a) => a.id === heroLesson.actId);

  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">${dayLabel()} Â· ${greeting()}, ${esc(userName())}</div>
        <h1 class="topbar__title">${next ? 'Your agent is waiting.' : 'You built it. Now ship it.'}</h1>
        <p class="topbar__sub">${next ? 'One lesson at a time. Small proofs, real code, no passive watching.' : 'Every act is complete. Go back to the Lab and build something that is yours.'}</p>
      </div>
      <div class="topbar__actions">
        <button class="btn btn--ghost btn--small" data-place>${icon('target')} Choose what you know</button>
        <span class="chip chip--streak">${icon('flame')} ${streak.current} day${streak.current === 1 ? '' : 's'}</span>
        <span class="chip chip--xp">${icon('bolt')} ${fmtNum(store.state.xp)} XP</span>
      </div>
    </div>

    <section class="hero">
      <div class="hero__copy">
        <div class="hero__eyebrow"><span class="pulse-dot"></span> ${next ? `Act ${heroAct.num} Â· ${heroAct.title}` : 'All acts complete'}</div>
        <h2 class="hero__title">${next ? `Next up: <em>${esc(heroLesson.title)}</em>` : 'You are <em>NOVA</em>.'}</h2>
        <p class="hero__desc">${next ? esc(heroLesson.subtitle) : 'You assembled every capability: runtime, voice, hands, memory, mind, crew, trust, launch. The next move is a project of your own.'}</p>
        <div class="hero__actions">
          <button class="btn btn--primary" data-go="${next ? `lesson/${next.id}` : 'finish'}">
            ${next ? 'Continue' : 'Portfolio brief'} ${icon('arrow')}
          </button>
          <button class="btn btn--ghost" data-go="path">${icon('map')} View the path</button>
        </div>
        <div class="hero__meta">
          <div><b>${overall.done}/${overall.total}</b> lessons</div>
          <div><b>${fmtMinutes(totalMinutes)}</b> total course</div>
          <div><b>${fmtTime(totalTime)}</b> invested</div>
          <div><b>${challengeCount}</b> challenges passed</div>
        </div>
      </div>
      <div class="hero__visual">${agentOrb(startedActs(), overall.done, overall.total)}</div>
    </section>

    <div class="grid grid--3" style="margin-bottom:18px">
      ${statCard('flame', 'Streak', `${streak.current}<small>days</small>`, `Best ${streak.best} Â· ${streak.freezes} freeze${streak.freezes === 1 ? '' : 's'} left`)}
      ${statCard('clock', 'Time invested', `${Math.floor(totalTime / 3600)}<small>h</small>`, `${fmtTime(totalTime)} across ${Object.keys(store.state.time.perDay).length} active days`)}
      ${statCard('trophy', 'Level', `${lvl.index}<small>${lvl.name}</small>`, lvl.next ? `${fmtNum(lvl.toNext)} XP to ${lvl.next}` : 'Max level reached')}
    </div>

    <div class="grid grid--sidebar">
      <div class="stack">
        <div class="card">
          <div class="card__head">
            <div class="card__title">${icon('target')} Today's session</div>
            <span class="card__hint">resets at midnight</span>
          </div>
          <div class="quest-list">
            <div class="quest ${q.lesson ? 'is-done' : ''}">
              <span class="quest__check">âœ“</span>
              <span class="quest__text">Complete 1 lesson</span>
              <span class="quest__xp">+${next ? next.xp : 0} XP</span>
            </div>
            <div class="quest ${q.challenge ? 'is-done' : ''}">
              <span class="quest__check">âœ“</span>
              <span class="quest__text">Pass 1 code challenge</span>
              <span class="quest__xp">+25 XP</span>
            </div>
            <div class="quest ${q.reviews >= 3 ? 'is-done' : ''}">
              <span class="quest__check">âœ“</span>
              <span class="quest__text">Review 3 cards <span style="color:var(--text-3)">(${reviewGoal}/3)</span></span>
              <span class="quest__xp">+8 XP each</span>
            </div>
          </div>
          <div style="margin-top:16px">
            <button class="btn btn--primary btn--wide" data-go="${next ? `lesson/${next.id}` : 'finish'}">
              ${next ? `Start: ${esc(heroLesson.title)}` : 'See your portfolio'} ${icon('arrow')}
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('calendar')} Your first seven days</div><span class="card__hint">45 min / day</span></div>
          <p style="font-size:14.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">A simple week-one schedule so you always know what to do next. Skipped lessons are handled automatically.</p>
          <button class="btn btn--wide btn--ghost" data-plan>Show the plan ${icon('arrow')}</button>
        </div>

        <div class="card">
          <div class="card__head">
            <div class="card__title">${icon('map')} The path</div>
            <button class="btn btn--small btn--ghost" data-go="path">Open map</button>
          </div>
          <div class="stack" style="gap:10px">
            ${acts.map((a) => {
              const p = store.actProgress(a.id);
              return `<div class="quest" style="padding:12px 14px">
                <span class="act__num" style="font-size:11px;padding:4px 7px">${a.num}</span>
                <span class="quest__text" style="flex:1">${a.title}<span style="display:block;font-size:12px;color:var(--text-3)">${a.codename} Â· ${p.done}/${p.total}</span></span>
                <span style="width:64px">${ring(p.pct, 34, 4)}</span>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card__head">
            <div class="card__title">${icon('refresh')} Review due</div>
            <span class="card__hint">${dueCount} due Â· ${due.fresh.length} new</span>
          </div>
          <p style="font-size:15px;color:var(--text-2);line-height:1.6;margin-bottom:16px">
            ${dueCount ? `You have <b style="color:var(--text)">${dueCount}</b> card${dueCount === 1 ? '' : 's'} ready. Five minutes now saves an hour later.` : due.fresh.length ? `${due.fresh.length} new cards are waiting. Retrieval beats re-reading.` : 'All clear. Nothing is due right now.'}
          </p>
          <button class="btn btn--wide ${dueCount || due.fresh.length ? 'btn--primary' : 'btn--ghost'}" data-go="review">
            ${dueCount || due.fresh.length ? 'Start review' : 'Practice anyway'} ${icon('arrow')}
          </button>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('sparkles')} Achievements</div><span class="card__hint">${Object.keys(store.state.achievements).length}/${achievements.length}</span></div>
          <div class="badge-grid">
            ${achievements.slice(0, 4).map((a) => `
              <div class="badge ${store.state.achievements[a.id] ? 'is-earned' : ''}">
                <div class="badge__icon">${a.icon}</div>
                <div class="badge__name">${a.name}</div>
              </div>`).join('')}
          </div>
          <button class="btn btn--small btn--ghost" style="margin-top:14px;width:100%" data-go="stats">See all</button>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('hash')} Token & model tools</div><span class="card__hint">in-app + external</span></div>
          <p style="font-size:14.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">Paste a prompt, a chat history, or a document and see the real GPT tokenizer split it â€” with token IDs, context usage, and cost.</p>
          <button class="btn btn--wide btn--primary" data-go="tokens">Open the Token Studio ${icon('arrow')}</button>
          <div class="stack" style="gap:8px">
            <a class="btn btn--wide btn--ghost" href="https://poloclub.github.io/transformer-explainer/" target="_blank" rel="noopener noreferrer">Transformer Explainer ${icon('arrow')}</a>
            <a class="btn btn--wide btn--ghost" href="https://tiktokenizer.vercel.app/" target="_blank" rel="noopener noreferrer">Tiktokenizer ${icon('arrow')}</a>
            <a class="btn btn--wide btn--ghost" href="https://platform.openai.com/tokenizer" target="_blank" rel="noopener noreferrer">OpenAI tokenizer ${icon('arrow')}</a>
            <a class="btn btn--wide btn--ghost" href="https://protocaol-explorer-alpha.vercel.app" target="_blank" rel="noopener noreferrer">Protocol Explorer (how the internet moves data) ${icon('arrow')}</a>
          </div>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('book')} New to AI?</div></div>
          <p style="font-size:14.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">${glossary.length} terms explained from scratch â€” token, model, RAG, agent, trace, and everything in between.</p>
          <button class="btn btn--wide btn--ghost" data-go="glossary">Open the glossary ${icon('arrow')}</button>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('play')} Watch next</div><span class="card__hint">verified links</span></div>
          <p style="font-size:14.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">${videoPicks.length} hand-picked YouTube walkthroughs, matched to the act you are in. No random algorithm.</p>
          <button class="btn btn--wide btn--ghost" data-go="videos">See the picks ${icon('arrow')}</button>
        </div>
      </div>
    </div>`;

  bindGo(main);
  bindPlace(main);
}

function statCard(ic, label, value, sub) {
  return `<div class="stat">
    <div class="stat__label">${icon(ic)} ${label}</div>
    <div class="stat__val">${value}</div>
    <div class="stat__sub">${sub}</div>
  </div>`;
}

/* --------------------------------- path ---------------------------------- */

function viewPath() {
  const overall = store.overall();
  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">The curriculum</div>
        <h1 class="topbar__title">Assemble NOVA</h1>
        <p class="topbar__sub">${acts.length} acts, ${allLessons.length} lessons, about ${fmtMinutes(totalMinutes)} of focused work. Each act upgrades one part of the harness.</p>
      </div>
      <div class="topbar__actions">
        <button class="btn btn--ghost btn--small" data-place>${icon('target')} Choose what you know</button>
        <span class="chip">${icon('check')} ${overall.done}/${overall.total}</span>
        <span class="chip chip--xp">${icon('bolt')} ${fmtNum(store.state.xp)} XP</span>
      </div>
    </div>
    <div class="card" style="margin-bottom:24px;padding:16px 20px">
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <span style="font-size:13.5px;color:var(--text-3)">Overall progress</span>
        <span style="font-size:13.5px;color:var(--text-2)">${Math.round(overall.pct)}%</span>
      </div>
      <div class="progress"><div class="progress__bar" style="width:${overall.pct}%"></div></div>
    </div>
    ${acts.map((a) => actSection(a)).join('')}`;

  main.querySelectorAll('[data-lesson]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.lesson;
      const lesson = lessonById[id];
      if (b.classList.contains('is-locked')) {
        toast('Finish the previous lessons to unlock this one', { type: 'bad', iconName: 'lock' });
        return;
      }
      nav('lesson', id);
    });
  });
  bindPlace(main);
}

function actSection(act) {
  const p = store.actProgress(act.id);
  return `
    <section class="act">
      <div class="act__head">
        <span class="act__num">ACT ${act.num}</span>
        <div>
          <h2 class="act__title">${act.title}</h2>
          <p class="act__topic">${esc(act.topic || '')}</p>
          <p class="act__desc">${esc(act.desc)}</p>
          <div class="act__skills">${(act.skills || []).map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        </div>
        <div class="act__progress">
          <span class="act__pct">${p.done}/${p.total} Â· ${Math.round(p.pct)}%</span>
          <div class="progress progress--thin"><div class="progress__bar" style="width:${p.pct}%"></div></div>
        </div>
      </div>
      <div class="path">
        ${act.lessons.map((l) => node(l)).join('')}
      </div>
    </section>`;
}

function node(l) {
  const skipped = store.isSkipped(l.id);
  const done = store.isComplete(l.id);
  const unlocked = store.isUnlocked(l);
  const next = !done && !skipped && unlocked && store.nextLesson()?.id === l.id;
  const cls = skipped ? 'is-skipped' : done ? 'is-done' : !unlocked ? 'is-locked' : next ? 'is-current' : '';
  return `
    <button class="node ${cls}" data-lesson="${l.id}" ${!unlocked && !done && !skipped ? 'aria-disabled="true"' : ''}>
      <span class="node__dot"></span>
      <span class="node__icon">${icon(done ? 'check' : l.icon || 'book')}</span>
      <span class="node__body">
        <span class="node__title">${esc(l.title)} ${l.capstone ? '<span class="tag tag--cap" style="font-size:11px;padding:2px 7px;border-radius:6px">CAPSTONE</span>' : ''} ${skipped ? '<span class="tag tag--skip">SKIPPED</span>' : ''}</span>
        <span class="node__sub">${esc(l.subtitle)}</span>
      </span>
      <span class="node__meta">
        <span class="tag tag--time">${l.minutes} min</span>
        <span class="tag">${l.xp} XP</span>
      </span>
      <span class="node__arrow">${icon(unlocked || done ? 'chevronRight' : 'lock')}</span>
    </button>`;
}

/* -------------------------------- lesson --------------------------------- */

function viewLesson(id) {
  const lesson = lessonById[id];
  if (!lesson) { nav('path'); return; }
  if (!store.isUnlocked(lesson) && !store.isComplete(lesson.id) && !store.isSkipped(lesson.id)) {
    toast('That lesson is still locked', { type: 'bad', iconName: 'lock' });
    nav('path');
    return;
  }
  currentRoute = 'lesson';
  main.innerHTML = '';
  const idx = allLessons.findIndex((l) => l.id === id);
  const next = allLessons[idx + 1] || null;
  lessonCleanup = mountLesson(main, lesson, {
    onVideo: showVideo,
    onExit: () => nav('path'),
    onNext: () => {
      if (next) nav('lesson', next.id);
      else nav('path');
    },
  });
}

/* ---------------------------------- lab ---------------------------------- */

const SNIPPETS = [
  {
    name: 'Hello, model',
    desc: 'One call, token usage',
    code: `import nova

messages = [{"role": "user", "content": "Explain an AI agent in one sentence."}]
reply = nova.chat(messages)

print("NOVA:", reply.content)
print("tokens:", reply.usage["input_tokens"], "+", reply.usage["output_tokens"])`,
  },
  {
    name: 'Tool loop',
    desc: 'Model proposes, code executes',
    code: `import nova

TOOLS = [{
    "name": "add",
    "description": "Add two numbers.",
    "parameters": {"type": "object",
        "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
        "required": ["a", "b"]},
}]

def add(a, b): return a + b

messages = [{"role": "user", "content": "use add on 40 and 2"}]

for step in range(4):
    reply = nova.chat(messages, tools=TOOLS)
    messages.append({"role": "assistant", "content": reply.content})
    if not reply.tool_calls:
        print("FINAL:", reply.content)
        break
    for call in reply.tool_calls:
        print("tool call:", call.name, call.arguments)
        result = add(**call.arguments)
        messages.append({"role": "tool", "content": str(result)})`,
  },
  {
    name: 'Mini RAG',
    desc: 'Embed, rank, cite',
    code: `import nova

DOCS = [
    "Refunds are accepted within 30 days of purchase.",
    "Standard shipping takes 3 to 5 business days.",
    "Support is available Monday to Friday, 9am to 5pm.",
]
index = [(d, nova.embed(d)) for d in DOCS]

def retrieve(q, k=2):
    qv = nova.embed(q)
    ranked = sorted(((nova.cosine(qv, v), d) for d, v in index), reverse=True)
    return ranked[:k]

for score, doc in retrieve("I want to send it back"):
    print(round(score, 3), "|", doc)`,
  },
  {
    name: 'Structured extract',
    desc: 'Strip fences, parse, validate',
    code: `import json

def strip_fences(s):
    s = s.strip()
    if s.startswith("\`\`\`"):
        s = s.split("\\n", 1)[1].rsplit("\`\`\`", 1)[0]
    return s.strip()

raw = 'Here you go:\\n\`\`\`json\\n{"name": "Ada", "age": 36}\\n\`\`\`'
data = json.loads(strip_fences(raw))
print(data["name"], data["age"])`,
  },
  {
    name: 'Budgeted loop',
    desc: 'Stop before it runs away',
    code: `import nova

MAX_STEPS = 3
spent = 0.0

for step in range(MAX_STEPS):
    reply = nova.chat([{"role": "user", "content": "plan the task"}])
    cost = (reply.usage["input_tokens"] + reply.usage["output_tokens"]) / 1e6 * 0.15
    spent += cost
    print(f"step {step + 1}: \${cost:.6f} | total \${spent:.6f}")
    if spent > 0.001:
        print("cost ceiling hit â€” stopping")
        break`,
  },
  {
    name: 'Retry with backoff',
    desc: 'The pattern you reuse forever',
    code: `import random, time

class RateLimitError(Exception): pass

def flaky():
    if random.random() < 0.7:
        raise RateLimitError("429")
    return "ok"

for attempt in range(5):
    try:
        print("result:", flaky())
        break
    except RateLimitError:
        delay = 2 ** attempt + random.uniform(0, 0.2)
        print(f"retry in {delay:.2f}s")
        time.sleep(min(delay, 0.4))`,
  },
];

function viewLab() {
  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">Playground</div>
        <h1 class="topbar__title">The Lab</h1>
        <p class="topbar__sub">Real Python, real execution, no setup. The offline <code style="font-size:14.5px">nova</code> module is injected into every run.</p>
      </div>
      <div class="topbar__actions">
        <span class="chip">${icon('terminal')} python 3.12</span>
      </div>
    </div>
    <div class="lab">
      <div class="lab__main">
        <div class="editor">
          <div class="editor__bar">
            <span class="editor__name">playground.py</span>
            <span class="spacer"></span>
            <button class="btn btn--primary btn--small" id="labRun">${icon('play')} Run</button>
          </div>
          <div class="editor__body">
            <div class="editor__gutter" id="labGutter"></div>
            <div class="editor__wrap"><textarea id="labCode" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(SNIPPETS[0].code)}</textarea></div>
          </div>
          <div class="editor__foot">
            <span class="hint">Ctrl + Enter to run Â· <code style="font-size:12px">import nova</code> for the offline model</span>
            <button class="btn btn--small btn--ghost" id="labClear">Clear</button>
          </div>
          <div class="term" id="labTerm" hidden></div>
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('sparkles')} Snippets</div><span class="card__hint">click to load</span></div>
          ${SNIPPETS.map((s, i) => `<button class="snippet" data-snippet="${i}"><b>${s.name}</b><span>${s.desc}</span></button>`).join('')}
        </div>
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('info')} Offline model</div></div>
          <p style="font-size:13.5px;line-height:1.7;color:var(--text-2)">
            <code style="font-size:12.5px">nova.chat(messages)</code> returns a reply + token usage.<br>
            <code style="font-size:12.5px">nova.embed(text)</code> returns a 256-dim vector.<br>
            <code style="font-size:12.5px">nova.cosine(a, b)</code> compares two vectors.<br>
            Swap in a real SDK when you have a key â€” the shape is identical.
          </p>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('key')} Live model (optional)</div></div>
          <p style="font-size:13px;line-height:1.65;color:var(--text-2);margin-bottom:12px">Have an OpenAI-compatible key? Make one real call. The key is sent with this request only â€” it is never stored.</p>
          <input id="liveBase" type="text" value="https://api.openai.com/v1" placeholder="https://api.openai.com/v1" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(12,10,7,.8);color:var(--text);font-family:var(--mono);font-size:13px;margin-bottom:8px" />
          <input id="liveModel" type="text" value="gpt-4o-mini" placeholder="model" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(12,10,7,.8);color:var(--text);font-family:var(--mono);font-size:13px;margin-bottom:8px" />
          <input id="liveKey" type="password" placeholder="sk-â€¦ (not saved)" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(12,10,7,.8);color:var(--text);font-family:var(--mono);font-size:13px;margin-bottom:8px" />
          <textarea id="livePrompt" rows="2" placeholder="Ask somethingâ€¦" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(12,10,7,.8);color:var(--text);font-family:var(--font);font-size:13px;resize:vertical;margin-bottom:10px">Explain an AI agent in one sentence.</textarea>
          <button class="btn btn--primary btn--wide btn--small" id="liveCall">${icon('bolt')} Call live model</button>
          <div id="liveResult" class="live-result" hidden></div>
        </div>
      </div>
    </div>`;

  const ta = $('#labCode');
  const gutter = $('#labGutter');
  const term = $('#labTerm');
  const runBtn = $('#labRun');

  const sync = () => {
    const lines = ta.value.split('\n').length;
    gutter.innerHTML = Array.from({ length: Math.max(lines, 1) }, (_, i) => `<span>${i + 1}</span>`).join('');
  };
  const saved = localStorage.getItem('nova.lab.code');
  if (saved) ta.value = saved;
  sync();
  ta.addEventListener('input', () => { sync(); localStorage.setItem('nova.lab.code', ta.value); });
  ta.addEventListener('scroll', () => { gutter.style.transform = `translateY(${-ta.scrollTop}px)`; });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(en);
      ta.selectionStart = ta.selectionEnd = s + 4;
      sync(); localStorage.setItem('nova.lab.code', ta.value);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  });

  $('#labClear').addEventListener('click', () => {
    ta.value = '';
    localStorage.removeItem('nova.lab.code');
    sync(); term.hidden = true;
  });

  main.querySelectorAll('[data-snippet]').forEach((b) => b.addEventListener('click', () => {
    ta.value = SNIPPETS[Number(b.dataset.snippet)].code;
    localStorage.setItem('nova.lab.code', ta.value);
    sync();
    ta.focus();
  }));

  async function run() {
    if (!ta.value.trim()) return;
    runBtn.disabled = true;
    runBtn.innerHTML = `${icon('refresh')} Runningâ€¦`;
    term.hidden = false;
    term.innerHTML = `<div class="term__head"><span class="dot"></span> running</div><div class="term__empty">executing playground.pyâ€¦</div>`;
    try {
      const data = await runPython(ta.value);
      const head = data.ok
        ? `<div class="term__head"><span class="dot"></span> exit ${data.exitCode} Â· ${data.ms}ms</div>`
        : `<div class="term__head"><span class="dot is-bad"></span> ${data.timedOut ? 'timed out' : `exit ${data.exitCode}`} Â· ${data.ms}ms</div>`;
      const out = data.stdout ? `<span class="ok">${esc(data.stdout)}</span>` : '';
      const err = data.stderr ? `<span class="err">${esc(data.stderr)}</span>` : '';
      term.innerHTML = head + `<pre>${out}${out && err ? '\n' : ''}${err || (!out && data.ok ? '<span class="meta">(no output)</span>' : '')}</pre>`;
    } catch (err) {
      const hint = /fetch/i.test(err.message) ? 'Could not reach the Python runner. If you deployed the frontend to Cloudflare, set localStorage.setItem("nova.apiBase", "https://your-backend") or run the backend locally with npm start.' : err.message;
      term.innerHTML = `<div class="term__head"><span class="dot is-bad"></span> error</div><pre><span class="err">${esc(hint)}</span></pre>`;
    } finally {
      runBtn.disabled = false;
      runBtn.innerHTML = `${icon('play')} Run`;
    }
  }
  runBtn.addEventListener('click', run);

  const liveResult = $('#liveResult');
  $('#liveCall').addEventListener('click', async () => {
    const key = $('#liveKey').value.trim();
    const prompt = $('#livePrompt').value.trim();
    if (!key || !prompt) { toast('Add a key and a prompt first', { type: 'bad', iconName: 'alert' }); return; }
    const btn = $('#liveCall');
    btn.disabled = true;
    btn.innerHTML = `${icon('refresh')} Callingâ€¦`;
    liveResult.hidden = false;
    liveResult.innerHTML = '<span class="meta">waiting for the providerâ€¦</span>';
    try {
      const res = await fetch(apiUrl('/api/live'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: $('#liveBase').value.trim(),
          model: $('#liveModel').value.trim(),
          key,
          messages: [
            { role: 'system', content: 'You are a concise tutor.' },
            { role: 'user', content: prompt },
          ],
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        liveResult.innerHTML = `<span class="err">${esc(data.error || 'Request failed')}</span>`;
        return;
      }
      const usage = data.usage ? `${data.usage.prompt_tokens || 0} in Â· ${data.usage.completion_tokens || 0} out` : 'usage not reported';
      liveResult.innerHTML = `<span class="ok">${esc(data.content)}</span><span class="meta">${esc(usage)}</span>`;
    } catch (err) {
      const msg = /fetch/i.test(err.message || '')
        ? 'No backend reachable. Live calls need a server (npm start locally, or set nova.apiBase to a hosted backend). The rest of the Lab runs fully in your browser.'
        : (err.message || String(err));
      liveResult.innerHTML = `<span class="err">${esc(msg)}</span>`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = `${icon('bolt')} Call live model`;
    }
  });
}

/* -------------------------------- review --------------------------------- */

function viewReview() {
  const due = store.dueCards();
  let queue = [...due.due, ...due.fresh].slice(0, 12);
  let pos = 0;
  let flipped = false;
  let graded = 0;

  const render = () => {
    if (!queue.length || pos >= queue.length) {
      const all = store.dueCards();
      main.innerHTML = `
        <div class="topbar">
          <div>
            <div class="topbar__eyebrow">Spaced repetition</div>
            <h1 class="topbar__title">Review</h1>
            <p class="topbar__sub">Short, repeated retrieval is what moves knowledge into long-term memory.</p>
          </div>
        </div>
        <div class="card card--pad-lg" style="text-align:center;max-width:560px;margin:40px auto">
          <div style="font-size:44px;margin-bottom:14px">${graded ? 'âœ¦' : 'â—Œ'}</div>
          <h2 style="font-size:24px;margin-bottom:10px">${graded ? 'Session complete' : 'Nothing due right now'}</h2>
          <p style="color:var(--text-2);font-size:15.5px;line-height:1.65;margin-bottom:22px">
            ${graded ? `You reviewed <b>${graded}</b> card${graded === 1 ? '' : 's'}. They will come back at expanding intervals â€” 1, 3, 7, 16, 35 days.` : `New cards are available whenever you want them. ${all.fresh.length} waiting.`}
          </p>
          <div class="row" style="justify-content:center">
            <button class="btn btn--primary" data-again>${graded ? 'Review more' : 'Practice now'} ${icon('arrow')}</button>
            <button class="btn btn--ghost" data-go="path">Back to path</button>
          </div>
        </div>`;
      main.querySelector('[data-again]')?.addEventListener('click', () => {
        const d = store.dueCards();
        queue = [...d.due, ...d.fresh].slice(0, 12);
        pos = 0; graded = 0; flipped = false;
        render();
      });
      bindGo(main);
      return;
    }

    const card = queue[pos];
    main.innerHTML = `
      <div class="topbar">
        <div>
          <div class="topbar__eyebrow">Spaced repetition Â· Act ${card.act}</div>
          <h1 class="topbar__title">Review</h1>
          <p class="topbar__sub">Retrieve first, then flip. The effort is the point.</p>
        </div>
        <div class="topbar__actions">
          <span class="chip">${pos + 1} / ${queue.length}</span>
          <span class="chip chip--streak">${icon('refresh')} ${store.state.reviewCount} total</span>
        </div>
      </div>
      <div class="progress progress--thin" style="max-width:620px;margin:0 auto 22px"><div class="progress__bar" style="width:${(pos / queue.length) * 100}%"></div></div>
      <div class="flashcard ${flipped ? 'is-flipped' : ''}" id="card">
        <div class="flashcard__inner">
          <div class="flashcard__face">
            <div class="flashcard__tag">Question</div>
            <div class="flashcard__q">${esc(card.q)}</div>
            <div class="flashcard__hint">click to reveal</div>
          </div>
          <div class="flashcard__face flashcard__face--back">
            <div class="flashcard__tag">Answer</div>
            <div class="flashcard__a">${esc(card.a)}</div>
          </div>
        </div>
      </div>
      <div class="review__actions">
        ${flipped
          ? `<button class="btn btn--small" data-grade="again">Again</button>
             <button class="btn btn--small" data-grade="hard">Hard</button>
             <button class="btn btn--primary" data-grade="good">Good ${icon('check')}</button>`
          : `<button class="btn btn--primary" data-flip>Reveal answer ${icon('arrow')}</button>`}
      </div>`;

    $('#card').addEventListener('click', () => { flipped = !flipped; render(); });
    main.querySelector('[data-flip]')?.addEventListener('click', () => { flipped = true; render(); });
    main.querySelectorAll('[data-grade]').forEach((b) => b.addEventListener('click', () => {
      store.gradeCard(card.id, b.dataset.grade);
      store.checkAchievements();
      graded += 1;
      pos += 1;
      flipped = false;
      if (b.dataset.grade === 'good') toast('Card scheduled <b>+8 XP</b>', { type: 'xp', iconName: 'bolt', duration: 1600 });
      render();
    }));
    bindGo(main);
  };

  render();
}

/* -------------------------------- glossary -------------------------------- */

function viewGlossary() {
  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">Reference Â· from zero</div>
        <h1 class="topbar__title">Glossary</h1>
        <p class="topbar__sub">Every term used in the course, explained in plain language. No prior knowledge assumed.</p>
      </div>
      <div class="topbar__actions"><span class="chip">${icon('book')} ${glossary.length} terms</span></div>
    </div>
    <div class="card glossary-tools">
      <input id="glossarySearch" type="search" placeholder="Search a term, e.g. token, RAG, traceâ€¦" autocomplete="off" />
      <div class="glossary-cats">
        ${glossaryCategories.map((c) => `<button class="glossary-cat ${c.id === 'all' ? 'is-active' : ''}" data-cat="${c.id}">${c.label}</button>`).join('')}
      </div>
    </div>
    <div id="glossaryList" class="glossary-grid"></div>`;

  let cat = 'all';
  let query = '';
  const listEl = $('#glossaryList');

  const render = () => {
    const items = glossary.filter((t) => {
      const inCat = cat === 'all' || t.tag === cat;
      const hay = `${t.term} ${t.short} ${t.detail} ${t.why}`.toLowerCase();
      return inCat && (!query || hay.includes(query));
    });
    listEl.innerHTML = items.length
      ? items.map((t) => `
          <article class="gcard" data-term="${t.id}" tabindex="0" role="button" aria-label="Open details for ${esc(t.term)}">
            <div class="gcard__top">
              <h3>${esc(t.term)}</h3>
              <span class="gcard__tag">${esc(glossaryCategories.find((c) => c.id === t.tag)?.label || t.tag)}</span>
            </div>
            <p class="gcard__short">${esc(t.short)}</p>
            <p class="gcard__detail">${esc(t.detail)}</p>
            <div class="gcard__foot">
              <span><b>Why it matters:</b> ${esc(t.why)}</span>
              <span class="gcard__where">${esc(t.where)}</span>
            </div>
          </article>`).join('')
      : `<div class="card" style="padding:30px;text-align:center;color:var(--text-2)">No terms match. Try a different word or category.</div>`;
    main.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('is-active', b.dataset.cat === cat));
    listEl.querySelectorAll('[data-term]').forEach((card) => {
      if (card.dataset.bound) return;
      card.dataset.bound = '1';
      const open = () => showGlossaryTerm(card.dataset.term);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  };

  $('#glossarySearch').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
  main.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; render(); }));
  render();
}

function glossaryArt(tag) {
  const common = 'viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const arts = {
    basics: '<svg ' + common + '><rect x="18" y="14" width="84" height="16" rx="4" opacity=".35"/><rect x="18" y="34" width="84" height="16" rx="4" opacity=".6"/><rect x="18" y="54" width="84" height="16" rx="4"/><circle cx="34" cy="22" r="3" fill="currentColor"/><circle cx="34" cy="42" r="3" fill="currentColor"/><circle cx="34" cy="62" r="3" fill="currentColor"/></svg>',
    models: '<svg ' + common + '><circle cx="24" cy="20" r="5"/><circle cx="24" cy="60" r="5"/><circle cx="60" cy="40" r="7"/><circle cx="96" cy="20" r="5"/><circle cx="96" cy="60" r="5"/><path d="M29 20h24M29 60h24M67 40h24M29 23l24 14M29 57l24-14M67 37l24-14M67 43l24 14"/></svg>',
    prompts: '<svg ' + common + '><rect x="14" y="12" width="52" height="30" rx="8"/><path d="M26 22h28M26 30h18"/><rect x="56" y="38" width="50" height="30" rx="8" opacity=".7"/><path d="M68 48h26M68 56h16"/></svg>',
    tools: '<svg ' + common + '><circle cx="44" cy="40" r="16"/><path d="M44 24v6M44 50v6M28 40h6M54 40h6M32.7 28.7l4.2 4.2M51.1 47.1l4.2 4.2M32.7 51.3l4.2-4.2M51.1 32.9l4.2-4.2"/><rect x="78" y="26" width="26" height="28" rx="4"/><path d="M86 34h10M86 42h10M86 50h6"/></svg>',
    memory: '<svg ' + common + '><ellipse cx="40" cy="22" rx="22" ry="7"/><path d="M18 22v36c0 3.9 9.9 7 22 7s22-3.1 22-7V22"/><ellipse cx="40" cy="58" rx="22" ry="7" opacity=".5"/><circle cx="92" cy="40" r="14"/><path d="M86 40l4 4 8-8"/></svg>',
    agency: '<svg ' + common + '><circle cx="40" cy="40" r="20" opacity=".25"/><path d="M30 40h30M50 30l10 10-10 10"/><circle cx="83" cy="40" r="14" opacity=".4"/><path d="M70 40h8M74 34l6 6-6 6"/></svg>',
    safety: '<svg ' + common + '><path d="M60 12l34 12v22c0 15-14 24-34 30-20-6-34-15-34-30V24l34-12z"/><path d="M44 42l10 10 22-22" stroke-width="2.4"/></svg>',
    shipping: '<svg ' + common + '><path d="M16 58h88M26 58V28l34-10 34 10v30"/><path d="M40 58V40h40v18"/><path d="M52 22l8-6 8 6" opacity=".6"/><circle cx="60" cy="14" r="3" fill="currentColor"/></svg>',
  };
  return arts[tag] || arts.basics;
}

function showGlossaryTerm(id) {
  const t = glossary.find((x) => x.id === id);
  if (!t) return;
  const root = $('#modal');
  root.hidden = false;
  const cat = glossaryCategories.find((c) => c.id === t.tag);
  const related = glossary.filter((x) => x.tag === t.tag && x.id !== t.id).slice(0, 5);
  root.innerHTML = `
    <div class="modal modal--glossary" role="dialog" aria-modal="true" aria-label="${esc(t.term)}">
      <button class="modal__close" id="glossaryClose" aria-label="Close">×</button>
      <div class="glossary-modal__art">${glossaryArt(t.tag)}</div>
      <div class="glossary-modal__head">
        <span class="gcard__tag">${esc(cat?.label || t.tag)}</span>
        <h2 class="modal__title">${esc(t.term)}</h2>
        <p class="modal__sub">${esc(t.short)}</p>
      </div>
      <div class="glossary-modal__body">
        <div class="glossary-modal__section">
          <h3>In detail</h3>
          <p>${esc(t.detail)}</p>
        </div>
        <div class="glossary-modal__section">
          <h3>Why it matters</h3>
          <p>${esc(t.why)}</p>
        </div>
        <div class="glossary-modal__section">
          <h3>Where you meet it</h3>
          <p>${esc(t.where)}</p>
        </div>
        ${related.length ? `
        <div class="glossary-modal__section">
          <h3>Related terms</h3>
          <div class="glossary-modal__related">
            ${related.map((r) => `<button class="glossary-cat" data-grelated="${r.id}">${esc(r.term)}</button>`).join('')}
          </div>
        </div>` : ''}
      </div>
      <div class="glossary-modal__actions">
        <button class="btn btn--small btn--ghost" id="glossaryCopy">${icon('copy')} Copy term</button>
        <a class="btn btn--small btn--ghost" href="https://www.google.com/search?q=${encodeURIComponent(t.term + ' explained')}" target="_blank" rel="noopener noreferrer">Search the web ${icon('arrow')}</a>
      </div>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#glossaryClose').addEventListener('click', close);
  root.addEventListener('click', (e) => { if (e.target === root) close(); }, { once: true });
  root.querySelectorAll('[data-grelated]').forEach((b) => b.addEventListener('click', () => showGlossaryTerm(b.dataset.grelated)));
  $('#glossaryCopy').addEventListener('click', async () => {
    await copyText(t.term);
    toast('Term copied', { iconName: 'copy' });
  });
}

function showVideo(id) {
  const root = $('#modal');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal modal--video" role="dialog" aria-modal="true" aria-label="Video player">
      <button class="modal__close" id="videoClose" aria-label="Close">Ã—</button>
      <div class="video-frame">
        <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
      <a class="video-open" href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener noreferrer">Open on YouTube ${icon('arrow')}</a>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#videoClose').addEventListener('click', close);
  root.addEventListener('click', (e) => { if (e.target === root) close(); }, { once: true });
}

/* --------------------------------- videos --------------------------------- */

function viewVideos() {
  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">Curated Â· verified links</div>
        <h1 class="topbar__title">Watch next</h1>
        <p class="topbar__sub">Every link was checked against YouTube. Use these alongside the lessons, not instead of the code.</p>
      </div>
      <div class="topbar__actions"><span class="chip">${icon('play')} ${videoPicks.length} picks</span></div>
    </div>
    <div class="card glossary-tools">
      <div class="glossary-cats">
        ${videoGroups.map((g) => `<button class="glossary-cat ${g.id === 'all' ? 'is-active' : ''}" data-vgroup="${g.id}">${g.label}</button>`).join('')}
      </div>
    </div>
    <div id="videoList" class="video-grid"></div>`;

  let group = 'all';
  const listEl = $('#videoList');
  const render = () => {
    const items = videoPicks.filter((v) => group === 'all' || v.group === group);
    listEl.innerHTML = items.map((v) => `
      <article class="vcard">
        <button class="vcard__thumb" data-watch="${v.id}" aria-label="Play: ${esc(v.title)}">
          <img src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" />
          <span class="vcard__play">${icon('play')}</span>
          <span class="vcard__dur">${esc(v.duration)}</span>
        </button>
        <div class="vcard__body">
          <div class="vcard__meta"><span>${esc(v.channel)}</span><span>${esc(v.level)}</span></div>
          <h3><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${esc(v.title)}</a></h3>
          <p>${esc(v.why)}</p>
          <div class="vcard__foot"><span class="gcard__where">${esc(v.covers)}</span>${v.caveat ? `<span class="vcard__caveat">${esc(v.caveat)}</span>` : ''}</div>
        </div>
      </article>`).join('');
    main.querySelectorAll('[data-vgroup]').forEach((b) => b.classList.toggle('is-active', b.dataset.vgroup === group));
    listEl.querySelectorAll('[data-watch]').forEach((b) => b.addEventListener('click', () => showVideo(b.dataset.watch)));
  };
  main.querySelectorAll('[data-vgroup]').forEach((b) => b.addEventListener('click', () => { group = b.dataset.vgroup; render(); }));
  render();
}


/* --------------------------------- tokens -------------------------------- */

function viewTokens() {
  currentRoute = 'tokens';
  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">Studio · exact cl100k_base</div>
        <h1 class="topbar__title">See the tokens</h1>
        <p class="topbar__sub">Paste text and watch the real GPT-4 / GPT-3.5 tokenizer split it apart. Same vocabulary, same token IDs, no API key.</p>
      </div>
      <div class="topbar__actions"><span class="chip">${icon('hash')} <span id="tokBadge">loading…</span></span></div>
    </div>

    <div class="studio">
      <div class="card studio__input">
        <div class="studio__bar">
          <span class="studio__label">${icon('code')} Input</span>
          <span class="studio__live" id="tokLive">—</span>
        </div>
        <textarea id="tokInput" spellcheck="false" placeholder="Paste a message, a prompt, a document, or code…"></textarea>
        <div class="tok-samples" id="tokSamples">
          ${TOKEN_SAMPLES.map((s, i) => `<button class="glossary-cat ${i === 0 ? 'is-active' : ''}" data-tok-sample="${i}">${esc(s.label)}</button>`).join('')}
        </div>
        <div class="studio__hint">
          <b>Spaces matter.</b> A leading space is part of the token, so <code>world</code> and <code> world</code> are different tokens. Coloured chips are tokens, not words.
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('gauge')} Size</div><span class="card__hint">cl100k_base</span></div>
          <div class="tok-stats" id="tokStats"></div>
          <div class="tok-context">
            <div class="tok-context__row"><span id="tokCtxLabel">context window</span><b id="tokCtxPct">0%</b></div>
            <div class="progress progress--thin"><div class="progress__bar" id="tokCtxBar" style="width:0%"></div></div>
          </div>
        </div>

        <div class="card">
          <div class="card__head">
            <div class="card__title">${icon('chart')} Cost estimate</div>
            <select id="tokModel" class="tok-select">
              ${TOKEN_MODELS.map((m) => `<option value="${m.id}">${esc(m.label)}</option>`).join('')}
            </select>
          </div>
          <div class="tok-cost" id="tokCost"></div>
          <p class="tok-note">Illustrative list prices per 1M tokens. Your provider's current pricing wins.</p>
        </div>
      </div>
    </div>

    <div class="card tok-map">
      <div class="card__head">
        <div class="card__title">${icon('layers')} Token map</div>
        <div class="tok-legend"><span class="tok-chip tok-c0">word</span><span class="tok-chip tok-c3">space</span><span class="tok-chip tok-c5 is-raw">⟨byte⟩</span></div>
      </div>
      <div class="tok-chips" id="tokChips"><span class="tok-empty">Loading the vocabulary…</span></div>
      <div class="tok-detail" id="tokDetail">Click any token to inspect its ID and bytes. Raw-byte tokens are shown in angle brackets because emoji and some scripts split mid-character.</div>
      <div class="tok-actions">
        <button class="btn btn--small btn--ghost" id="tokCopy" disabled>${icon('copy')} Copy token IDs</button>
        <a class="btn btn--small btn--ghost" href="https://tiktokenizer.vercel.app/" target="_blank" rel="noopener noreferrer">Compare on Tiktokenizer ${icon('arrow')}</a>
        <a class="btn btn--small btn--ghost" href="https://platform.openai.com/tokenizer" target="_blank" rel="noopener noreferrer">OpenAI tokenizer ${icon('arrow')}</a>
      </div>
    </div>

    <div class="grid grid--3 tok-explain">
      <div class="card">
        <div class="card__title">${icon('chat')} Why a token, not a character?</div>
        <p>Models do maths on numbers, so text is chopped into numbered pieces. Common words become one token; rare words split into several. That is why "strawberry" is harder than it looks.</p>
      </div>
      <div class="card">
        <div class="card__title">${icon('bolt')} Why the bill moves</div>
        <p>You pay for every input token on every turn. A 30-turn chat resends the whole history each time, so cost grows much faster than the conversation feels like it does.</p>
      </div>
      <div class="card">
        <div class="card__title">${icon('compass')} Why the window fills</div>
        <p>Tokens are the unit of the context window. Code and JSON are token-dense: the same character count can cost far more than plain English. Measure before you assume.</p>
      </div>
    </div>`;

  const input = $('#tokInput');
  const chips = $('#tokChips');
  const detail = $('#tokDetail');
  const badge = $('#tokBadge');
  const live = $('#tokLive');
  const statsEl = $('#tokStats');
  const costEl = $('#tokCost');
  const modelSel = $('#tokModel');
  const ctxLabel = $('#tokCtxLabel');
  const ctxPct = $('#tokCtxPct');
  const ctxBar = $('#tokCtxBar');
  const copyBtn = $('#tokCopy');

  let tok = null;
  let last = null;
  let timer = null;
  const model = () => TOKEN_MODELS.find((m) => m.id === modelSel.value) || TOKEN_MODELS[0];

  const money = (n) => {
    if (!n) return '$0';
    if (n < 0.0001) return '<$0.0001';
    return `$${n.toFixed(4)}`;
  };

  const paint = () => {
    if (!tok) return;
    const text = input.value.slice(0, 20000);
    last = encode(text, tok);
    const tokenCount = last.count;
    const chars = last.chars;
    const bytes = last.bytes;
    const ratio = tokenCount ? (chars / tokenCount).toFixed(2) : '0';
    live.textContent = `${fmtNum(tokenCount)} tokens`;
    statsEl.innerHTML = [
      ['Tokens', fmtNum(tokenCount)],
      ['Characters', fmtNum(chars)],
      ['Bytes (UTF-8)', fmtNum(bytes)],
      ['Chars / token', ratio],
    ].map(([k, v]) => `<div class="tok-stat"><b>${v}</b><span>${k}</span></div>`).join('');

    const m = model();
    const pct = Math.min(100, (tokenCount / m.window) * 100);
    ctxLabel.textContent = `${fmtNum(tokenCount)} of ${fmtNum(m.window)} tokens · ${esc(m.label)}`;
    ctxPct.textContent = `${pct < 0.1 && pct > 0 ? '<0.1' : pct.toFixed(1)}%`;
    ctxBar.style.width = `${Math.max(pct, tokenCount ? 0.6 : 0)}%`;
    ctxBar.classList.toggle('is-warn', pct >= 80);

    const per1k = (price) => (tokenCount / 1e6) * price * 1000;
    costEl.innerHTML = `
      <div class="tok-cost__row"><span>1 call · as input</span><b>${money((tokenCount / 1e6) * m.input)}</b></div>
      <div class="tok-cost__row"><span>1,000 calls · as input</span><b>${money(per1k(m.input))}</b></div>
      <div class="tok-cost__row"><span>1,000 calls · as output</span><b>${money(per1k(m.output))}</b></div>`;

    chips.innerHTML = last.tokens.map((t, i) => `
      <button class="tok-chip tok-c${i % 6} ${t.raw ? 'is-raw' : ''} ${t.text.trim() ? '' : 'is-space'}" data-tok="${i}" title="token ${t.id}">${esc(visible(t.text)) || '&nbsp;'}</button>`).join('') || '<span class="tok-empty">Nothing to tokenize yet.</span>';
    chips.querySelectorAll('[data-tok]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = last.tokens[Number(b.dataset.tok)];
        detail.innerHTML = `<b>Token ${t.id}</b> · ${esc(JSON.stringify(t.text))} · bytes ${t.bytes.map((x) => x.toString(16).padStart(2, '0')).join(' ')}`;
      });
    });
    copyBtn.disabled = !tokenCount;
  };

  input.value = TOKEN_SAMPLES[0].text;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(paint, 110);
  });
  modelSel.addEventListener('change', paint);
  $('#tokSamples').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tok-sample]');
    if (!b) return;
    input.value = TOKEN_SAMPLES[Number(b.dataset.tokSample)].text;
    $('#tokSamples').querySelectorAll('[data-tok-sample]').forEach((x) => x.classList.toggle('is-active', x === b));
    paint();
  });
  copyBtn.addEventListener('click', async () => {
    if (!last) return;
    await copyText(JSON.stringify(last.tokens.map((t) => t.id)));
    toast('Token IDs copied', { iconName: 'copy' });
  });

  loadTokenizer()
    .then((loaded) => {
      tok = loaded;
      badge.textContent = 'exact GPT-4 encoding';
      paint();
    })
    .catch((err) => {
      badge.textContent = 'unavailable';
      chips.innerHTML = `<div class="tok-empty">Could not load the vocabulary: ${esc(err.message)}. The rest of the course still works.</div>`;
    });
}

function viewFinish() {
  const overall = store.overall();
  const lvl = store.level;
  const brief = `# ${userName()}'s Agent Project

## What it does
One sentence: ...

## Architecture
- Model: ...
- Harness: prompts, tools, memory, loop, guardrails
- Tools: ...
- Memory / RAG: ...

## Evals
- Golden set: N tasks
- Outcome pass rate: ...%
- Process checks: tool accuracy, cost, p95 latency

## Cost & latency
- Cost per run: $...
- p95 latency: ...ms

## What failed and how I fixed it
- ...

## Demo
Link / screenshot / recording: ...
`;

  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">The finish line</div>
        <h1 class="topbar__title">You built NOVA.</h1>
        <p class="topbar__sub">${overall.done === overall.total ? 'Every lesson is accounted for. Now prove it with a project of your own.' : `You are ${overall.done}/${overall.total} through the path. This is what the finish looks like.`}</p>
      </div>
      <div class="topbar__actions"><span class="chip chip--xp">${icon('trophy')} ${fmtNum(store.state.xp)} XP</span></div>
    </div>

    <div class="card" style="text-align:center;padding:36px;margin-bottom:18px;position:relative;overflow:hidden">
      <div style="font-size:48px;margin-bottom:8px">âœ¦</div>
      <div style="font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:var(--teal);margin-bottom:10px">Certificate of completion</div>
      <h2 style="font-size:30px;margin-bottom:8px">${esc(userName())}</h2>
      <p style="color:var(--text-2);font-size:15.5px;line-height:1.7;margin-bottom:18px">Assembled an AI agent from first principles â€” runtime, voice, hands, memory, mind, crew, trust and launch.</p>
      <div class="row" style="justify-content:center;gap:26px;flex-wrap:wrap">
        <span class="chip">${overall.done}/${overall.total} lessons</span>
        <span class="chip chip--xp">${fmtNum(store.state.xp)} XP</span>
        <span class="chip">${Object.keys(store.state.achievements).length} achievements</span>
        <span class="chip">Level ${lvl.index} Â· ${lvl.name}</span>
      </div>
      <div style="font-size:12px;color:var(--text-3);margin-top:16px">${dayLabel()} Â· NOVA Academy</div>
    </div>

    <div class="grid grid--sidebar">
      <div class="card">
        <div class="card__head"><div class="card__title">${icon('rocket')} What your portfolio must show</div></div>
        <div class="stack" style="gap:10px">
          ${[
            'One-sentence purpose â€” what the agent does for whom',
            'Architecture diagram â€” model, harness, tools, memory, loop',
            'Eval numbers â€” golden set size and pass rate',
            'Cost and p95 latency per run',
            'What failed, and how you fixed it',
            'A working demo: link, recording, or screenshot',
          ].map((x) => `<div class="quest"><span class="quest__check">âœ“</span><span class="quest__text">${x}</span></div>`).join('')}
        </div>
        <p style="font-size:13.5px;color:var(--text-3);line-height:1.7;margin-top:16px">A portfolio project is not a framework tutorial. It is a small, honest system with numbers attached. Build it in the Lab, then fill in the brief below.</p>
      </div>
      <div class="stack">
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('code')} Project brief</div></div>
          <p style="font-size:13.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">Copy this template into your README and fill in the blanks.</p>
          <pre class="brief">${esc(brief)}</pre>
          <button class="btn btn--primary btn--wide btn--small" id="copyBrief" style="margin-top:14px">${icon('copy')} Copy brief</button>
        </div>
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('flask')} Keep building</div></div>
          <p style="font-size:13.5px;color:var(--text-2);line-height:1.65;margin-bottom:14px">The Lab stays available forever. Revisit any lesson, re-run any challenge, and keep the flashcards alive.</p>
          <button class="btn btn--wide btn--ghost" data-go="lab">Open the Lab ${icon('arrow')}</button>
        </div>
      </div>
    </div>`;
  $('#copyBrief').addEventListener('click', async () => {
    await copyText(brief);
    toast('Portfolio brief copied', { iconName: 'copy' });
  });
  bindGo(main);
}

/* --------------------------------- stats --------------------------------- */

function viewStats() {
  const overall = store.overall();
  const lvl = store.level;
  const s = store.state;
  const challengesPassed = Object.values(s.challenges).filter((c) => c.passed).length;
  const quizTotal = Object.values(s.quiz).reduce((a, q) => a + q.total, 0);
  const quizCorrect = Object.values(s.quiz).reduce((a, q) => a + q.correct, 0);
  const accuracy = quizTotal ? Math.round((quizCorrect / quizTotal) * 100) : 0;

  const days = [];
  for (let i = 181; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = todayKey(d);
    const secs = s.time.perDay[key] || 0;
    days.push({ key, secs, dow: d.getDay() });
  }
  const heat = (secs) => secs <= 0 ? '' : secs < 300 ? 'l1' : secs < 900 ? 'l2' : secs < 1800 ? 'l3' : 'l4';

  main.innerHTML = `
    <div class="topbar">
      <div>
        <div class="topbar__eyebrow">Progress</div>
        <h1 class="topbar__title">Your record</h1>
        <p class="topbar__sub">Evidence of skill, not time-on-app. Everything here was earned by doing.</p>
      </div>
      <div class="topbar__actions"><span class="chip chip--xp">${icon('bolt')} ${fmtNum(s.xp)} XP</span></div>
    </div>

    <div class="grid grid--3" style="margin-bottom:18px">
      ${statCard('bolt', 'XP', fmtNum(s.xp), `Level ${lvl.index} Â· ${lvl.name}`)}
      ${statCard('book', 'Lessons', `${overall.done}<small>/${overall.total}</small>`, `${Math.round(overall.pct)}% of the path`)}
      ${statCard('clock', 'Time', `${Math.floor(s.time.total / 3600)}<small>h</small>`, fmtTime(s.time.total))}
      ${statCard('flame', 'Streak', `${s.streak.current}<small>days</small>`, `Best ${s.streak.best} Â· ${s.streak.freezes} freezes`)}
      ${statCard('code', 'Challenges', `${challengesPassed}`, 'passed at least once')}
      ${statCard('target', 'Quiz accuracy', `${accuracy}<small>%</small>`, `${quizCorrect}/${quizTotal} attempts`)}
    </div>

    <div class="grid grid--sidebar">
      <div class="stack">
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('activity')} Activity Â· last 26 weeks</div><span class="card__hint">${Object.keys(s.time.perDay).length} active days</span></div>
          <div class="heat" style="grid-template-rows:repeat(7,1fr);grid-auto-flow:column;grid-template-columns:repeat(26,1fr)">
            ${days.map((d) => `<div class="heat__cell ${heat(d.secs)}" title="${d.key} Â· ${fmtTime(d.secs)}"></div>`).join('')}
          </div>
          <div class="row" style="justify-content:flex-end;margin-top:12px;font-size:12px;color:var(--text-3);gap:6px">
            less <span class="heat__cell" style="width:11px;height:11px;border-radius:3px"></span>
            <span class="heat__cell l1" style="width:11px;height:11px;border-radius:3px"></span>
            <span class="heat__cell l2" style="width:11px;height:11px;border-radius:3px"></span>
            <span class="heat__cell l3" style="width:11px;height:11px;border-radius:3px"></span>
            <span class="heat__cell l4" style="width:11px;height:11px;border-radius:3px"></span> more
          </div>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('map')} Act completion</div></div>
          <div class="stack" style="gap:14px">
            ${acts.map((a) => {
              const p = store.actProgress(a.id);
              return `<div>
                <div class="row" style="justify-content:space-between;margin-bottom:6px">
                  <span style="font-size:14.5px;color:var(--text-2)"><b style="color:var(--text);font-family:var(--mono);font-size:12px">${a.num}</b> ${a.title}</span>
                  <span style="font-size:12.5px;color:var(--text-3)">${p.done}/${p.total}</span>
                </div>
                <div class="progress progress--thin"><div class="progress__bar" style="width:${p.pct}%"></div></div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card__head"><div class="card__title">${icon('trophy')} Achievements</div><span class="card__hint">${Object.keys(s.achievements).length}/${achievements.length}</span></div>
          <div class="badge-grid">
            ${achievements.map((a) => `<div class="badge ${s.achievements[a.id] ? 'is-earned' : ''}"><div class="badge__icon">${a.icon}</div><div class="badge__name">${a.name}</div><div class="badge__desc">${a.desc}</div></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="stack">
        <div class="card" style="text-align:center">
          <div class="card__head"><div class="card__title">${icon('sparkles')} NOVA</div></div>
          ${agentOrb(startedActs(), overall.done, overall.total)}
          <p style="font-size:13.5px;color:var(--text-3);margin-top:10px">${startedActs()} of ${acts.length} acts begun Â· ${overall.done} capabilities wired</p>
        </div>
        <div class="card">
          <div class="card__head"><div class="card__title">${icon('info')} Settings</div></div>
          <label style="display:block;font-size:12.5px;color:var(--text-3);margin-bottom:6px">Your name</label>
          <input id="nameInput" type="text" value="${esc(s.settings.name || '')}" placeholder="Operator" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(22,18,13,.8);color:var(--text);font-family:var(--font);font-size:14.5px;outline:none;margin-bottom:14px" />
          <label style="display:block;font-size:12.5px;color:var(--text-3);margin-bottom:6px">Weekly goal (days)</label>
          <input id="goalInput" type="number" min="1" max="7" value="${s.settings.weeklyGoal || 5}" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line-strong);background:rgba(22,18,13,.8);color:var(--text);font-family:var(--font);font-size:14.5px;outline:none;margin-bottom:14px" />
          <button class="btn btn--small btn--primary" id="saveSettings" style="width:100%">Save</button>
          <button class="btn btn--small btn--ghost" id="resetBtn" style="width:100%;margin-top:8px">Reset all progress</button>
        </div>
      </div>
    </div>`;

  $('#saveSettings').addEventListener('click', () => {
    s.settings.name = $('#nameInput').value.trim();
    s.settings.weeklyGoal = Math.max(1, Math.min(7, Number($('#goalInput').value) || 5));
    store.commit();
    toast('Settings saved', { iconName: 'check' });
    renderShell();
  });

  $('#resetBtn').addEventListener('click', () => {
    modal({
      iconName: 'alert',
      title: 'Reset everything?',
      sub: 'This deletes your XP, progress, streaks, reviews, and saved explanations. It cannot be undone.',
      actions: [
        { id: 'cancel', label: 'Keep my progress' },
        { id: 'reset', label: 'Reset', primary: true, onClick: () => { store.reset(); nav('home'); } },
      ],
    });
  });
}

const FIRST_WEEK = [
  ['Day 1', 'Meet the model', ['a0l1', 'a0l2']],
  ['Day 2', 'Prompts & API calls', ['a0l3', 'a0l4']],
  ['Day 3', 'Python you need', ['a0l5', 'a0l6']],
  ['Day 4', 'HTTP, secrets, FastAPI', ['a0l7', 'a0l8']],
  ['Day 5', 'First capstone', ['a0cap']],
  ['Day 6', 'Start the harness', ['a1l1', 'a1l2']],
  ['Day 7', 'Review & build', ['review', 'lab']],
];

function showFirstWeek() {
  const root = $('#modal');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" style="text-align:left;max-width:540px">
      <div class="modal__icon" style="margin-left:0">${icon('calendar')}</div>
      <h2 class="modal__title">Your first seven days</h2>
      <p class="modal__sub" style="text-align:left">About 45 minutes a day. Skipped lessons are already crossed out for you.</p>
      <div class="week-list" style="position:relative">
        ${FIRST_WEEK.map(([day, focus, ids]) => `
          <div class="week-row">
            <b>${day}</b>
            <span>${focus}</span>
            <small>${ids.map((id) => store.isSkipped(id) ? 'skipped' : id === 'review' ? 'review' : id === 'lab' ? 'lab' : lessonById[id]?.title || id).join(' Â· ')}</small>
          </div>`).join('')}
      </div>
      <div class="modal__actions" style="justify-content:flex-start;position:relative;margin-top:20px">
        <button class="btn btn--primary" id="weekStart">Start day 1 ${icon('arrow')}</button>
        <button class="btn btn--ghost" id="weekClose">Close</button>
      </div>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#weekClose').addEventListener('click', close);
  $('#weekStart').addEventListener('click', () => {
    close();
    const first = FIRST_WEEK[0][2].find((id) => !store.isSkipped(id));
    nav(first && lessonById[first] ? 'lesson' : 'path', first);
  });
}

const PLACEMENT_GROUPS = [
  { id: 'ai', label: 'AI / LLM basics', detail: 'models, tokens, prompts, API keys, message roles', lessons: ['a0l1', 'a0l2', 'a0l3', 'a0l4'] },
  { id: 'py-basics', label: 'Python basics', detail: 'variables, types, loops, functions', lessons: ['a0l5'] },
  { id: 'py-data', label: 'Python for agents', detail: 'dicts, JSON, type hints, exceptions', lessons: ['a0l6'] },
  { id: 'http', label: 'HTTP, APIs & secrets', detail: 'status codes, retries, .env, API keys', lessons: ['a0l7'] },
  { id: 'fastapi', label: 'FastAPI', detail: 'endpoints, validation, streaming', lessons: ['a0l8'] },
];

function showPlacement() {
  const root = $('#modal');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" style="text-align:left;max-width:540px">
      <div class="modal__icon" style="margin-left:0">${icon('target')}</div>
      <h2 class="modal__title">Choose what you already know</h2>
      <p class="modal__sub" style="text-align:left">Tick anything you have already learned. Those lessons are marked <b>skipped</b> and your path jumps to the next thing you don't know. You can change this any time.</p>
      <div class="place-list" style="position:relative">
        ${PLACEMENT_GROUPS.map((g) => `
          <label class="place-row">
            <input type="checkbox" data-place-id="${g.id}" ${g.lessons.every((id) => store.isSkipped(id)) ? 'checked' : ''} />
            <span class="place-row__box">âœ“</span>
            <span><b>${g.label}</b><small>${g.detail}</small></span>
          </label>`).join('')}
      </div>
      <div class="modal__actions" style="justify-content:flex-start;position:relative;margin-top:20px">
        <button class="btn btn--primary" id="placeApply">Skip selected ${icon('arrow')}</button>
        <button class="btn btn--ghost" id="placeReset">Start from zero</button>
        <button class="btn btn--ghost" id="placeCancel">Cancel</button>
      </div>
    </div>`;

  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#placeCancel').addEventListener('click', close);
  $('#placeReset').addEventListener('click', () => {
    store.clearSkipped(); close(); renderShell(); render();
    toast('Everything is back in your path', { iconName: 'refresh' });
  });
  $('#placeApply').addEventListener('click', () => {
    const ids = PLACEMENT_GROUPS.filter((g) => root.querySelector(`[data-place-id="${g.id}"]`).checked).flatMap((g) => g.lessons);
    store.setSkipped(ids);
    close(); renderShell(); render();
    const next = store.nextLesson();
    toast(next ? `Jumped to <b>${esc(next.title)}</b>` : 'All lessons accounted for', { iconName: 'sparkles' });
  });
}

/* ------------------------------- onboarding ------------------------------ */

function maybeOnboard() {
  if (store.state.onboarded) return;
  const root = $('#modal');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" style="text-align:left;max-width:520px">
      <div class="modal__icon" style="margin-left:0">${icon('sparkles')}</div>
      <h2 class="modal__title">Welcome to NOVA Academy.</h2>
      <p class="modal__sub" style="text-align:left">
        You are going to <b>assemble an AI agent</b>, one capability at a time. Not by watching â€” by running code in this app.
      </p>
      <div class="stack" style="gap:10px;margin-bottom:22px;position:relative">
        ${[
          ['00', 'Foundations', 'start from zero'],
          ['01', 'Ignition', 'the Python that matters'],
          ['02', 'Voice', 'LLMs & prompts'],
          ['03', 'Hands', 'tools & the loop'],
          ['04', 'Memory', 'RAG & context'],
          ['05', 'Mind', 'planning & agency'],
          ['06', 'Crew', 'multi-agent'],
          ['07', 'Trust', 'evals & safety'],
          ['08', 'Launch', 'ship it'],
        ].map(([n, t, d]) => `<div class="row" style="gap:10px;font-size:14.5px;color:var(--text-2)"><span style="font-family:var(--mono);font-size:11.5px;color:var(--teal);width:22px">${n}</span><b style="color:var(--text);font-weight:600;width:78px">${t}</b><span style="color:var(--text-3)">${d}</span></div>`).join('')}
      </div>
      <div style="display:flex;gap:10px;margin-bottom:20px;position:relative">
        <div style="flex:1"><div style="font-family:var(--display);font-size:22px;font-weight:700">${allLessons.length}</div><div style="font-size:11.5px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em">lessons</div></div>
        <div style="flex:1"><div style="font-family:var(--display);font-size:22px;font-weight:700">${fmtMinutes(totalMinutes)}</div><div style="font-size:11.5px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em">of work</div></div>
        <div style="flex:1"><div style="font-family:var(--display);font-size:22px;font-weight:700">${fmtNum(totalXp)}</div><div style="font-size:11.5px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em">XP available</div></div>
      </div>
      <label style="display:block;font-size:12.5px;color:var(--text-3);margin-bottom:6px;position:relative">What should I call you? (optional)</label>
      <input id="obName" type="text" placeholder="Operator" style="width:100%;padding:12px 14px;border-radius:11px;border:1px solid var(--line-strong);background:rgba(22,18,13,.8);color:var(--text);font-family:var(--font);font-size:15.5px;outline:none;margin-bottom:16px;position:relative" />
      <div class="modal__actions" style="justify-content:flex-start;position:relative">
        <button class="btn btn--primary" id="obStart">Enter the academy ${icon('arrow')}</button>
        <button class="btn btn--ghost" id="obSkip">Skip intro</button>
      </div>
    </div>`;
  const finish = (name) => {
    store.state.settings.name = name;
    store.state.onboarded = true;
    store.commit();
    root.hidden = true;
    root.innerHTML = '';
    renderShell();
    render();
    if (name) toast(`Welcome, <b>${esc(name)}</b>. Start with Act 00.`, { iconName: 'sparkles' });
  };
  $('#obStart').addEventListener('click', () => finish($('#obName').value.trim()));
  $('#obSkip').addEventListener('click', () => finish(''));
  $('#obName').addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(e.target.value.trim()); });
}

/* ----------------------------- install prompt ----------------------------- */

let deferredInstallPrompt = null;

function setupInstallPrompt() {
  if (window.matchMedia('(display-mode: standalone)').matches) return;
  const dismissed = localStorage.getItem('nova.installDismissed');
  if (dismissed && Date.now() - Number(dismissed) < 7 * 86400000) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showInstallBanner();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallBanner();
    toast('NOVA Academy installed', { iconName: 'sparkles' });
  });
}

function showInstallBanner() {
  if (document.querySelector('.install-banner')) return;
  const banner = document.createElement('div');
  banner.className = 'install-banner';
  banner.innerHTML = `
    <span class="install-banner__icon">${icon('sparkles')}</span>
    <span class="install-banner__text">Install NOVA Academy for offline access</span>
    <button class="btn btn--small btn--primary" id="installBtn">Install</button>
    <button class="btn btn--small btn--ghost" id="installDismiss">Not now</button>`;
  document.body.appendChild(banner);
  banner.querySelector('#installBtn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    hideInstallBanner();
    if (outcome === 'dismissed') localStorage.setItem('nova.installDismissed', String(Date.now()));
  });
  banner.querySelector('#installDismiss').addEventListener('click', () => {
    localStorage.setItem('nova.installDismissed', String(Date.now()));
    hideInstallBanner();
  });
}

function hideInstallBanner() {
  document.querySelector('.install-banner')?.remove();
}

/* -------------------------------- router --------------------------------- */

function bindGo(root) {
  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const [name, arg] = b.dataset.go.split('/');
    nav(name, arg);
  }));
}

function bindPlace(root) {
  root.querySelectorAll('[data-place]').forEach((b) => b.addEventListener('click', showPlacement));
  root.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', showFirstWeek));
}

function render() {
  if (lessonCleanup) { lessonCleanup(); lessonCleanup = null; }
  const { name, arg } = parseHash();
  currentRoute = name === 'lesson' ? 'lesson' : name;
  if (!['home', 'path', 'glossary', 'videos', 'tokens', 'lesson', 'lab', 'review', 'stats', 'finish'].includes(name)) {
    nav('home');
    return;
  }
  renderShell();
  if (name === 'home') viewHome();
  else if (name === 'path') viewPath();
  else if (name === 'glossary') viewGlossary();
  else if (name === 'videos') viewVideos();
  else if (name === 'tokens') viewTokens();
  else if (name === 'lesson') viewLesson(arg);
  else if (name === 'lab') viewLab();
  else if (name === 'review') viewReview();
  else if (name === 'stats') viewStats();
  else if (name === 'finish') viewFinish();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

window.addEventListener('hashchange', render);

// re-render shell on state changes (XP, streak) without disturbing the lesson view
store.subscribe(() => {
  if (currentRoute !== 'lesson') renderShell();
});

render();
setTimeout(maybeOnboard, 500);
setupInstallPrompt();

// keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const map = { h: 'home', p: 'path', g: 'glossary', v: 'videos', t: 'tokens', l: 'lab', r: 'review', s: 'stats' };
  if (map[e.key.toLowerCase()]) nav(map[e.key.toLowerCase()]);
});
