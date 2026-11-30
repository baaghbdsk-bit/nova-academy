/* Interactive demo widgets used inside lessons. */

import { icon, esc } from './ui.js';

const STOP = new Set(`a an the is are was were be been being of to in on for with at by from and or but if then than that this these those i you he she it we they my your our their me us them do does did how what when where why who which can could should would will just very so not no yes about into over under`.split(' '));

const SYN = {
  return: 'refund', returns: 'refund', refund: 'refund', refunds: 'refund', send: 'refund', back: 'refund',
  deploy: 'deploy', deployment: 'deploy', release: 'deploy', ship: 'deploy',
  key: 'key', keys: 'key', rotate: 'rotate',
  database: 'database', db: 'database', reset: 'reset',
  shipping: 'shipping', delivery: 'shipping', deliver: 'shipping', arrive: 'shipping',
  support: 'support', help: 'support',
  cost: 'price', costs: 'price', price: 'price', pricing: 'price', dollars: 'price', dollar: 'price',
};

function normTokens(text) {
  const out = [];
  for (const raw of String(text || '').toLowerCase().match(/[a-z0-9']+/g) || []) {
    if (STOP.has(raw)) continue;
    let t = SYN[raw] || raw;
    if (t.length > 3 && t.endsWith('s')) t = t.slice(0, -1);
    out.push(t);
  }
  return out;
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function embed(text, dim = 256) {
  const v = new Array(dim).fill(0);
  for (const t of normTokens(text)) {
    const h = hash(t);
    v[h % dim] += (h >> 8) % 2 === 0 ? 1 : -1;
  }
  let n = 0;
  for (const x of v) n += x * x;
  n = Math.sqrt(n) || 1;
  return v.map((x) => x / n);
}

function cosine(a, b) {
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return d / ((Math.sqrt(na) || 1) * (Math.sqrt(nb) || 1));
}

/* ------------------------------- tokenizer -------------------------------- */

const tokenizer = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Tokenizer</div>
    <p class="demo__desc">Type a prompt. Real tokenizers split on sub-words, punctuation and whitespace — code is expensive because every symbol is a token.</p>
    <input type="text" id="tok-in" value="Explain agentic AI like I'm five, with one example." />
    <div class="tokbox" id="tok-out"></div>
    <div class="demo__stat">
      <div><b id="tok-count">0</b> tokens</div>
      <div><b id="tok-chars">0</b> characters</div>
      <div><b id="tok-cost">$0</b> input @ $0.15/1M</div>
    </div>`,
  mount(el) {
    const input = el.querySelector('#tok-in');
    const out = el.querySelector('#tok-out');
    const count = el.querySelector('#tok-count');
    const chars = el.querySelector('#tok-chars');
    const cost = el.querySelector('#tok-cost');
    const split = (s) => {
      const parts = s.match(/\s+|[A-Za-z]+|\d+|[^\sA-Za-z\d]/g) || [];
      const toks = [];
      for (const p of parts) {
        if (/^\s+$/.test(p)) continue;
        if (p.length > 5) {
          for (let i = 0; i < p.length; i += 4) toks.push(p.slice(i, i + 4));
        } else toks.push(p);
      }
      return toks;
    };
    const update = () => {
      const toks = split(input.value);
      out.innerHTML = toks.map((t, i) => `<span class="tok ${i % 2 ? 'tok--alt' : ''}">${esc(t)}</span>`).join('');
      count.textContent = toks.length;
      chars.textContent = input.value.length;
      cost.textContent = `$${((toks.length / 1e6) * 0.15).toFixed(8)}`;
    };
    input.addEventListener('input', update);
    update();
  },
};

/* ------------------------------- temperature ------------------------------ */

const temperature = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Temperature</div>
    <p class="demo__desc">A model outputs a probability for every possible next token. Temperature sharpens or flattens that distribution.</p>
    <label>temperature: <b id="temp-val">0.7</b></label>
    <input type="range" id="temp" min="0" max="1.6" step="0.1" value="0.7" style="width:100%;accent-color:#e0683a" />
    <div class="bars" id="temp-bars"></div>`,
  mount(el) {
    const slider = el.querySelector('#temp');
    const val = el.querySelector('#temp-val');
    const bars = el.querySelector('#temp-bars');
    const words = ['the', 'a', 'this', 'it', 'one'];
    const logits = [2.4, 1.9, 1.4, 1.0, 0.6];
    const render = () => {
      const t = Math.max(0.05, Number(slider.value));
      val.textContent = t.toFixed(1);
      const exps = logits.map((l) => Math.exp(l / t));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sum);
      bars.innerHTML = words.map((w, i) => `
        <div class="bar">
          <span style="font-family:var(--mono)">"${w}"</span>
          <span class="bar__val">${(probs[i] * 100).toFixed(1)}%</span>
          <div class="bar__track"><div class="bar__fill ${i ? 'bar__fill--alt' : ''}" style="width:${(probs[i] * 100).toFixed(1)}%"></div></div>
        </div>`).join('');
    };
    slider.addEventListener('input', render);
    render();
  },
};

/* ------------------------------ context cost ------------------------------ */

const contextcost = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Context cost</div>
    <p class="demo__desc">Every turn resends the whole history. Drag the conversation length and watch the input tokens pile up.</p>
    <label>turns: <b id="cc-turns">10</b></label>
    <input type="range" id="cc" min="1" max="40" value="10" style="width:100%;accent-color:#e0683a" />
    <div class="demo__stat">
      <div><b id="cc-last">0</b> tokens this turn</div>
      <div><b id="cc-total">0</b> tokens total</div>
      <div><b id="cc-usd">$0</b> at $0.15/1M</div>
    </div>
    <div class="bars" style="margin-top:16px">
      <div class="bar"><span>naive history</span><span class="bar__val" id="cc-naive">0%</span><div class="bar__track"><div class="bar__fill" id="cc-bar-naive" style="width:0%"></div></div></div>
      <div class="bar"><span>with compaction</span><span class="bar__val" id="cc-comp">0%</span><div class="bar__track"><div class="bar__fill bar__fill--alt" id="cc-bar-comp" style="width:0%"></div></div></div>
    </div>`,
  mount(el) {
    const slider = el.querySelector('#cc');
    const turnsEl = el.querySelector('#cc-turns');
    const last = el.querySelector('#cc-last');
    const total = el.querySelector('#cc-total');
    const usd = el.querySelector('#cc-usd');
    const naivePct = el.querySelector('#cc-naive');
    const compPct = el.querySelector('#cc-comp');
    const barN = el.querySelector('#cc-bar-naive');
    const barC = el.querySelector('#cc-bar-comp');
    const render = () => {
      const n = Number(slider.value);
      turnsEl.textContent = n;
      const perTurn = 220;
      let cum = 0, lastTurn = 0;
      for (let i = 1; i <= n; i++) { lastTurn = 200 + i * perTurn; cum += lastTurn; }
      const compact = Math.round(lastTurn * 1.15 + 400);
      last.textContent = lastTurn.toLocaleString();
      total.textContent = cum.toLocaleString();
      usd.textContent = `$${((cum / 1e6) * 0.15).toFixed(4)}`;
      const max = Math.max(cum, compact * n);
      naivePct.textContent = `${Math.round((cum / max) * 100)}%`;
      compPct.textContent = `${Math.round((compact / max) * 100)}%`;
      barN.style.width = `${(cum / max) * 100}%`;
      barC.style.width = `${(compact / max) * 100}%`;
    };
    slider.addEventListener('input', render);
    render();
  },
};

/* -------------------------------- embedding ------------------------------- */

const embedding = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Embeddings</div>
    <p class="demo__desc">A tiny hashed bag-of-words embedding runs in your browser. Real models are far better, but the geometry is the same.</p>
    <div class="demo__row" style="flex-direction:column;align-items:stretch">
      <div><label>sentence A</label><input type="text" id="emb-a" value="I want to return this item" /></div>
      <div><label>sentence B</label><input type="text" id="emb-b" value="How do I get a refund?" /></div>
    </div>
    <div class="demo__stat"><div><b id="emb-score">—</b> cosine similarity</div></div>
    <div class="bars"><div class="bar"><span>closeness</span><span class="bar__val" id="emb-pct">0%</span><div class="bar__track"><div class="bar__fill" id="emb-bar" style="width:0%"></div></div></div></div>
    <p class="demo__desc" style="margin-top:14px;margin-bottom:0" id="emb-note"></p>`,
  mount(el) {
    const a = el.querySelector('#emb-a');
    const b = el.querySelector('#emb-b');
    const score = el.querySelector('#emb-score');
    const pct = el.querySelector('#emb-pct');
    const bar = el.querySelector('#emb-bar');
    const note = el.querySelector('#emb-note');
    const render = () => {
      const s = cosine(embed(a.value), embed(b.value));
      score.textContent = s.toFixed(3);
      const p = Math.max(0, (s + 1) / 2) * 100;
      pct.textContent = `${Math.round(p)}%`;
      bar.style.width = `${p}%`;
      note.textContent = s > 0.5 ? 'Very close: likely about the same thing.' : s > 0.2 ? 'Somewhat related: overlapping concepts.' : 'Far apart: little shared meaning (or no shared words).';
    };
    a.addEventListener('input', render);
    b.addEventListener('input', render);
    render();
  },
};

/* ------------------------------- tool surface ----------------------------- */

const toolsurface = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Tool selection</div>
    <p class="demo__desc">Add overlapping tools and watch the model's confidence in picking the right one fall. Tool-surface restraint is a design skill.</p>
    <div id="ts-list" class="stack" style="gap:8px"></div>
    <div class="row" style="margin-top:14px">
      <button class="btn btn--small" id="ts-add">+ Add a tool</button>
      <button class="btn btn--small btn--ghost" id="ts-reset">Reset</button>
    </div>
    <div class="demo__stat"><div><b id="ts-conf">95%</b> selection confidence</div><div><b id="ts-n">2</b> tools exposed</div></div>
    <div class="bars"><div class="bar"><span>signal</span><span class="bar__val" id="ts-pct">95%</span><div class="bar__track"><div class="bar__fill" id="ts-bar" style="width:95%"></div></div></div></div>`,
  mount(el) {
    const base = ['search_docs', 'read_file', 'send_email', 'get_weather', 'query_db', 'web_search', 'list_files', 'create_ticket'];
    let tools = base.slice(0, 2);
    const list = el.querySelector('#ts-list');
    const conf = el.querySelector('#ts-conf');
    const n = el.querySelector('#ts-n');
    const pct = el.querySelector('#ts-pct');
    const bar = el.querySelector('#ts-bar');
    const render = () => {
      list.innerHTML = tools.map((t) => `<div class="quest" style="padding:8px 10px"><span class="quest__text" style="font-family:var(--mono);font-size:13px">${t}()</span><span class="quest__xp">tool</span></div>`).join('');
      const c = Math.max(12, Math.round(97 * Math.pow(0.86, tools.length - 1)));
      conf.textContent = `${c}%`;
      n.textContent = tools.length;
      pct.textContent = `${c}%`;
      bar.style.width = `${c}%`;
      bar.style.background = c > 70 ? 'linear-gradient(90deg,#c2522b,#b98a3e)' : c > 40 ? 'linear-gradient(90deg,#d9a441,#c98a2e)' : 'linear-gradient(90deg,#b84742,#b84742)';
    };
    el.querySelector('#ts-add').addEventListener('click', () => {
      if (tools.length < base.length) tools.push(base[tools.length]);
      render();
    });
    el.querySelector('#ts-reset').addEventListener('click', () => { tools = base.slice(0, 2); render(); });
    render();
  },
};

/* -------------------------------- tool loop ------------------------------- */

const toolloop = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> The agent loop</div>
    <p class="demo__desc">One question, four messages. Press run and watch the model propose, the code execute, and the result feed back.</p>
    <div class="row"><button class="btn btn--primary btn--small" id="tl-run">${icon('play')} Run the loop</button><button class="btn btn--small btn--ghost" id="tl-reset">Reset</button></div>
    <div class="sim" id="tl-sim"></div>`,
  mount(el) {
    const sim = el.querySelector('#tl-sim');
    const steps = [
      ['user', 'What is 17% of 4,312?'],
      ['model', 'I should call calculator("4312 * 0.17").'],
      ['tool', 'calculator → 733.04'],
      ['model', '17% of 4,312 is 733.04.'],
    ];
    let timer = null;
    const render = (count) => {
      sim.innerHTML = steps.slice(0, count).map(([kind, text], i) => {
        const cls = kind === 'model' ? (i === 1 ? 'is-think' : '') : kind === 'tool' ? 'is-act' : '';
        const label = kind === 'user' ? 'user' : kind === 'model' ? (i === 1 ? 'reason' : 'answer') : 'observe';
        return `<div class="sim__step ${cls}"><b>${label}</b><span>${text}</span></div>`;
      }).join('');
    };
    const run = () => {
      clearInterval(timer);
      render(0);
      let i = 0;
      timer = setInterval(() => {
        i += 1;
        render(i);
        if (i >= steps.length) clearInterval(timer);
      }, 650);
    };
    el.querySelector('#tl-run').addEventListener('click', run);
    el.querySelector('#tl-reset').addEventListener('click', () => { clearInterval(timer); render(0); });
    render(0);
  },
};

/* ---------------------------------- react --------------------------------- */

const react = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> ReAct trace</div>
    <p class="demo__desc">Reason → Act → Observe. Each observation changes what the agent does next.</p>
    <div class="row"><button class="btn btn--primary btn--small" id="rx-next">${icon('play')} Next step</button><button class="btn btn--small btn--ghost" id="rx-reset">Reset</button></div>
    <div class="sim" id="rx-sim"></div>`,
  mount(el) {
    const sim = el.querySelector('#rx-sim');
    const steps = [
      ['think', 'The user wants the cheapest flight to Tokyo. I need live prices.'],
      ['act', 'search_flights("Tokyo", "cheapest")'],
      ['obs', '3 results; lowest is $612 on ANA, departing 09:40.'],
      ['think', 'I should check the return date before recommending.'],
      ['act', 'search_flights("Tokyo", return="2026-12-10")'],
      ['obs', 'Return fare $655. Total $1,267.'],
      ['answer', 'Cheapest round trip: $1,267 on ANA.'],
    ];
    let i = 0;
    const render = () => {
      sim.innerHTML = steps.slice(0, i).map(([kind, text]) => {
        const cls = kind === 'think' ? 'is-think' : kind === 'act' ? 'is-act' : kind === 'obs' ? 'is-obs' : '';
        const label = kind === 'answer' ? 'answer' : kind;
        return `<div class="sim__step ${cls}"><b>${label}</b><span>${text}</span></div>`;
      }).join('');
    };
    el.querySelector('#rx-next').addEventListener('click', () => { if (i < steps.length) i += 1; render(); });
    el.querySelector('#rx-reset').addEventListener('click', () => { i = 0; render(); });
    render();
  },
};

/* ----------------------------- context budget ----------------------------- */

const contextbudget = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Context budget</div>
    <p class="demo__desc">More context is not free. Past a point, cost keeps rising while signal quality falls.</p>
    <label>context used: <b id="cb-val">40%</b></label>
    <input type="range" id="cb" min="5" max="100" value="40" style="width:100%;accent-color:#e0683a" />
    <div class="bars">
      <div class="bar"><span>cost</span><span class="bar__val" id="cb-cost">$0.002</span><div class="bar__track"><div class="bar__fill" id="cb-bar-cost" style="width:40%"></div></div></div>
      <div class="bar"><span>signal quality</span><span class="bar__val" id="cb-q">100%</span><div class="bar__track"><div class="bar__fill bar__fill--alt" id="cb-bar-q" style="width:100%"></div></div></div>
    </div>
    <p class="demo__desc" style="margin-top:14px;margin-bottom:0" id="cb-note"></p>`,
  mount(el) {
    const slider = el.querySelector('#cb');
    const val = el.querySelector('#cb-val');
    const cost = el.querySelector('#cb-cost');
    const q = el.querySelector('#cb-q');
    const bc = el.querySelector('#cb-bar-cost');
    const bq = el.querySelector('#cb-bar-q');
    const note = el.querySelector('#cb-note');
    const render = () => {
      const p = Number(slider.value);
      val.textContent = `${p}%`;
      cost.textContent = `$${(p * 0.00009).toFixed(4)}`;
      const quality = p <= 70 ? 100 : Math.max(45, 100 - (p - 70) * 1.6);
      q.textContent = `${Math.round(quality)}%`;
      bc.style.width = `${p}%`;
      bq.style.width = `${quality}%`;
      note.textContent = p <= 70 ? 'Healthy: enough room for the task and the evidence.' : p <= 88 ? 'Getting crowded: context rot starts here. Compact or retrieve less.' : 'Overfull: you are paying more for worse answers.';
    };
    slider.addEventListener('input', render);
    render();
  },
};

/* -------------------------------- compaction ------------------------------ */

const compaction = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Compaction</div>
    <p class="demo__desc">The window is full. Choose what the summary must keep, then compact. Losing the wrong line changes everything later.</p>
    <div id="cp-list" class="checklist"></div>
    <div class="row" style="margin-top:14px"><button class="btn btn--primary btn--small" id="cp-run">Compact</button><button class="btn btn--small btn--ghost" id="cp-reset">Reset</button></div>
    <div id="cp-out"></div>`,
  mount(el) {
    const items = [
      ['goal', 'Goal: ship the billing migration by Friday', true],
      ['chat', 'User said "thanks!" and "sounds good"', false],
      ['constraint', 'Constraint: no downtime during business hours', true],
      ['dup', 'The same stack trace, pasted three times', false],
      ['bug', 'Open bug: webhook retries duplicate charges', true],
      ['decision', 'Decision: use idempotency keys on all writes', true],
    ];
    const list = el.querySelector('#cp-list');
    const out = el.querySelector('#cp-out');
    let picked = new Set();
    const render = () => {
      list.innerHTML = items.map(([id, text], i) => `
        <button class="check ${picked.has(id) ? 'is-pass' : ''}" data-id="${id}">
          <span class="check__box">✓</span><span>${text}</span>
        </button>`).join('');
      list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        const id = b.dataset.id;
        picked.has(id) ? picked.delete(id) : picked.add(id);
        render();
      }));
    };
    el.querySelector('#cp-run').addEventListener('click', () => {
      const must = ['goal', 'constraint', 'bug', 'decision'];
      const missing = must.filter((m) => !picked.has(m));
      const noise = ['chat', 'dup'].filter((n) => picked.has(n));
      if (!missing.length && !noise.length) {
        out.innerHTML = `<div class="quiz__explain" style="margin-top:14px"><b>Clean compaction.</b> You kept the goal, constraints, open bug, and decision — and dropped chit-chat and duplicates. That summary can drive the next 20 turns.</div>`;
      } else {
        out.innerHTML = `<div class="quiz__explain is-bad" style="margin-top:14px"><b>Not yet.</b> ${missing.length ? `You dropped: ${missing.join(', ')}. ` : ''}${noise.length ? `You kept noise: ${noise.join(', ')}. ` : ''}A good summary preserves decisions, constraints, open bugs, and the goal — nothing else.</div>`;
      }
    });
    el.querySelector('#cp-reset').addEventListener('click', () => { picked = new Set(); out.innerHTML = ''; render(); });
    render();
  },
};

/* ------------------------------- reliability ------------------------------ */

const reliability = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Compounding reliability</div>
    <p class="demo__desc">Per-step success multiplies. This is why long agent runs fail far more often than they feel like they should.</p>
    <div class="demo__row">
      <div><label>steps: <b id="rl-steps-v">5</b></label><input type="range" id="rl-steps" min="1" max="20" value="5" style="width:100%;accent-color:#e0683a" /></div>
      <div><label>per-step: <b id="rl-rate-v">95%</b></label><input type="range" id="rl-rate" min="80" max="99" value="95" style="width:100%;accent-color:#e0683a" /></div>
    </div>
    <div class="demo__stat"><div><b id="rl-out">77%</b> end-to-end success</div></div>
    <div class="bars"><div class="bar"><span>success</span><span class="bar__val" id="rl-pct">77%</span><div class="bar__track"><div class="bar__fill" id="rl-bar" style="width:77%"></div></div></div></div>
    <p class="demo__desc" style="margin-top:14px;margin-bottom:0" id="rl-note"></p>`,
  mount(el) {
    const steps = el.querySelector('#rl-steps');
    const rate = el.querySelector('#rl-rate');
    const sv = el.querySelector('#rl-steps-v');
    const rv = el.querySelector('#rl-rate-v');
    const out = el.querySelector('#rl-out');
    const pct = el.querySelector('#rl-pct');
    const bar = el.querySelector('#rl-bar');
    const note = el.querySelector('#rl-note');
    const render = () => {
      const n = Number(steps.value);
      const r = Number(rate.value) / 100;
      const success = Math.pow(r, n) * 100;
      sv.textContent = n;
      rv.textContent = `${rate.value}%`;
      out.textContent = `${success.toFixed(0)}%`;
      pct.textContent = `${success.toFixed(0)}%`;
      bar.style.width = `${success}%`;
      bar.style.background = success > 70 ? 'linear-gradient(90deg,#c2522b,#b98a3e)' : success > 40 ? 'linear-gradient(90deg,#d9a441,#c98a2e)' : 'linear-gradient(90deg,#b84742,#b84742)';
      note.textContent = success > 70 ? 'Healthy for a short run. Keep steps few and checks frequent.' : success > 40 ? 'Fragile. Add checks between steps and a recovery path.' : 'This will fail most of the time. Reduce steps or add human checkpoints.';
    };
    steps.addEventListener('input', render);
    rate.addEventListener('input', render);
    render();
  },
};

/* ---------------------------------- trace --------------------------------- */

const trace = {
  html: `
    <div class="demo__label"><span class="pulse-dot"></span> Read a trace</div>
    <p class="demo__desc">Click a step. Find the slow call, the failed call, and the expensive call — three different problems in one run.</p>
    <div class="sim" id="tr-list"></div>
    <div id="tr-detail"></div>`,
  mount(el) {
    const steps = [
      { name: 'plan', type: 'llm', ms: 820, tokens: '540 → 90', usd: 0.0021, status: 'ok' },
      { name: 'read_pdf', type: 'tool', ms: 140, tokens: '—', usd: 0, status: 'ok' },
      { name: 'read_pdf', type: 'tool', ms: 9100, tokens: '—', usd: 0, status: 'error: timeout' },
      { name: 'summarize', type: 'llm', ms: 2100, tokens: '8,200 → 300', usd: 0.014, status: 'ok' },
    ];
    const list = el.querySelector('#tr-list');
    const detail = el.querySelector('#tr-detail');
    list.innerHTML = steps.map((s, i) => `
      <button class="sim__step" data-i="${i}" style="text-align:left;width:100%;cursor:pointer;border:1px solid var(--line)">
        <b>${s.type}</b><span>${s.name} · ${s.ms}ms · ${s.usd ? '$' + s.usd.toFixed(4) : 'free'} ${s.status.startsWith('error') ? '· ❌' : ''}</span>
      </button>`).join('');
    list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const s = steps[Number(b.dataset.i)];
      detail.innerHTML = `<div class="codeblock" style="margin-top:14px"><div class="codeblock__bar"><span class="codeblock__dots"><i></i><i></i><i></i></span><span class="codeblock__name">step</span></div><pre><code>${esc(JSON.stringify(s, null, 2))}</code></pre></div>`;
    }));
  },
};

export const DEMOS = {
  tokenizer,
  temperature,
  contextcost,
  embedding,
  toolsurface,
  toolloop,
  react,
  contextbudget,
  compaction,
  reliability,
  trace,
};

export function mountDemo(name, el) {
  const d = DEMOS[name];
  if (!d) return;
  el.innerHTML = d.html;
  d.mount?.(el);
}
