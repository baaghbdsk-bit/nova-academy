/* Lesson player: beats, quizzes, code challenges, demos, completion. */

import { store } from './store.js';
import { videosForLesson } from './data/videos.js';
import { icon, esc, toast, confetti, copyText, modal, apiUrl } from './ui.js';
import { mountDemo } from './demos.js';

/* ----------------------------- syntax highlight --------------------------- */

const KW = 'def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|with|try|except|finally|raise|pass|break|continue|lambda|None|True|False|yield|async|await|global|nonlocal|assert|del|is';
const TOKEN_RE = new RegExp(
  `(#[^\\n]*)|("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|\\b(${KW})\\b|\\b(\\d+(?:\\.\\d+)?)\\b|\\b([A-Za-z_]\\w*)(?=\\s*\\()`,
  'g'
);

export function highlightPython(code) {
  let out = '';
  let last = 0;
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [full, comment, str, kw, num, fn] = m;
    if (comment) out += `<span class="tok-c">${esc(comment)}</span>`;
    else if (str) out += `<span class="tok-s">${esc(str)}</span>`;
    else if (kw) out += `<span class="tok-k">${esc(kw)}</span>`;
    else if (num) out += `<span class="tok-n">${esc(num)}</span>`;
    else if (fn) out += `<span class="tok-f">${esc(fn)}</span>`;
    last = m.index + full.length;
  }
  out += esc(code.slice(last));
  return out;
}

function codeBlock(beat) {
  const name = beat.name || 'example.py';
  return `
    <div class="codeblock">
      <div class="codeblock__bar">
        <span class="codeblock__dots"><i></i><i></i><i></i></span>
        <span class="codeblock__name">${esc(name)}</span>
        <button class="codeblock__copy" data-copy>${icon('copy')} copy</button>
      </div>
      <pre><code>${highlightPython(beat.code || '')}</code></pre>
    </div>
    ${beat.caption ? `<p style="font-size:14.5px;color:var(--text-3);margin-top:-6px">${beat.caption}</p>` : ''}`;
}

/* ------------------------------- run python ------------------------------- */

async function runPython(code) {
  const res = await fetch(apiUrl('/api/run'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

function evalCheck(check, result) {
  if (!check) return true;
  switch (check.type) {
    case 'runs': return !!result.ok;
    case 'any': return true;
    case 'stdout_contains': return String(result.stdout || '').includes(String(check.value));
    case 'regex': {
      try { return new RegExp(check.value).test(String(result.stdout || '')); } catch { return false; }
    }
    default: return false;
  }
}

/* ------------------------------ lesson player ----------------------------- */

function renderLessonVideos(lessonId) {
  const picks = videosForLesson(lessonId);
  if (!picks.length) return '';
  return `
    <div class="lesson-videos">
      <div class="lesson-videos__label">${icon('play')} Short video for this topic</div>
      ${picks.map((v) => `
        <button class="lesson-video" data-lesson-video="${v.id}" aria-label="Play: ${esc(v.title)}">
          <span class="lesson-video__thumb">
            <img src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" />
            <span class="lesson-video__play">${icon('play')}</span>
          </span>
          <span class="lesson-video__body">
            <b>${esc(v.title)}</b>
            <small>${esc(v.channel)} · ${esc(v.duration)}${v.why ? ` · ${esc(v.why)}` : ''}</small>
          </span>
          <span class="lesson-video__go">Watch</span>
        </button>`).join('')}
    </div>`;
}

export function mountLesson(root, lesson, handlers = {}) {
  const beats = lesson.beats || [];
  let index = 0;
  let startedAt = Date.now();
  const quizDone = {};
  const challengeState = {}; // 'attempted' | 'passed'
  const cleanup = [];
  const codeKey = (i) => `nova.code.${lesson.id}.${i}`;

  const hasChallenge = beats.some((b) => b.type === 'challenge');
  const isCapstone = !!lesson.capstone;

  root.innerHTML = `
    <div class="lesson">
      <div class="lesson__top">
        <button class="lesson__back" data-back>${icon('chevronLeft')} Back to path</button>
        <span class="lesson__act">Act ${lesson.actNum} · ${esc(lesson.actTopic || lesson.actTitle)}</span>
      </div>
      <h1 class="lesson__title">${esc(lesson.title)}</h1>
      <p class="lesson__sub">${esc(lesson.subtitle)}</p>
      <div class="lesson__meta">
        <span>${icon('clock')} ${lesson.minutes} min</span>
        <span>${icon('bolt')} ${lesson.xp} XP</span>
        <span>${icon(isCapstone ? 'target' : 'book')} ${isCapstone ? 'Capstone' : 'Lesson'}</span>
      </div>
      ${renderLessonVideos(lesson.id)}
      <div class="beat-track" id="track">
        ${beats.map((_, i) => `<span class="beat-track__seg ${i === 0 ? 'is-now' : ''}"></span>`).join('')}
      </div>
      <div id="beatHost"></div>
      <details class="notes" id="notesPanel">
        <summary>${icon('book')} My notes <span class="notes__status" id="notesStatus"></span></summary>
        <div class="notes__body">
          <div class="notes__tools">
            <button class="btn btn--small btn--ghost" data-note-code>${icon('code')} Insert code block</button>
            <span>Saves automatically · supports fenced code</span>
          </div>
          <textarea id="notesText" spellcheck="false" placeholder="Write what you learned in your own words. Add a fenced code block when you want to keep a snippet."></textarea>
          <div id="notesPreview" class="notes__preview"></div>
        </div>
      </details>
      <div class="lesson__nav">
        <button class="btn btn--ghost btn--small" data-prev>${icon('chevronLeft')} Previous</button>
        <span class="spacer"></span>
        <span class="lesson__hint" id="navHint"></span>
        <button class="btn btn--primary" data-next>Continue ${icon('arrow')}</button>
      </div>
    </div>`;

  const host = root.querySelector('#beatHost');
  const track = root.querySelector('#track');
  const nextBtn = root.querySelector('[data-next]');
  const prevBtn = root.querySelector('[data-prev]');
  const hintEl = root.querySelector('#navHint');
  root.querySelectorAll('[data-lesson-video]').forEach((b) =>
    b.addEventListener('click', () => handlers.onVideo?.(b.dataset.lessonVideo))
  );

  /* -------------------------------- notes -------------------------------- */

  const notesTa = root.querySelector('#notesText');
  const notesPreview = root.querySelector('#notesPreview');
  const notesStatus = root.querySelector('#notesStatus');
  let noteTimer;

  const renderNotes = (text) => {
    if (!text.trim()) {
      notesPreview.innerHTML = `<p class="notes__empty">Nothing yet. Write one sentence in your own words, then add a code block if you want to keep a snippet.</p>`;
      return;
    }
    const parts = [];
    const re = /```(?:python)?\n([\s\S]*?)```/g;
    let last = 0;
    let m;
    let blocks = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push(`<p>${esc(text.slice(last, m.index))}</p>`);
      parts.push(`<div class="notes__code"><div class="notes__codebar">saved snippet</div><pre><code>${highlightPython(m[1])}</code></pre></div>`);
      blocks += 1;
      last = m.index + m[0].length;
    }
    if (last < text.length) parts.push(`<p>${esc(text.slice(last))}</p>`);
    notesPreview.innerHTML = parts.join('');
    notesStatus.textContent = blocks ? `· ${blocks} code block${blocks === 1 ? '' : 's'}` : '';
  };

  notesTa.value = store.state.notes[lesson.id] || '';
  renderNotes(notesTa.value);
  notesTa.addEventListener('input', () => {
    notesStatus.textContent = '· saving…';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      store.saveNote(lesson.id, notesTa.value);
      notesStatus.textContent = '· saved';
    }, 300);
    renderNotes(notesTa.value);
  });
  root.querySelector('[data-note-code]').addEventListener('click', () => {
    const s = notesTa.selectionStart;
    const e = notesTa.selectionEnd;
    const block = '\n```python\n\n```\n';
    notesTa.value = notesTa.value.slice(0, s) + block + notesTa.value.slice(e);
    notesTa.selectionStart = notesTa.selectionEnd = s + block.indexOf('\n\n') + 1;
    notesTa.focus();
    notesTa.dispatchEvent(new Event('input', { bubbles: true }));
  });

  function updateTrack() {
    [...track.children].forEach((seg, i) => {
      seg.classList.toggle('is-done', i < index);
      seg.classList.toggle('is-now', i === index);
    });
  }

  function updateNav() {
    const beat = beats[index];
    const last = index === beats.length - 1;
    nextBtn.innerHTML = last ? `Complete lesson ${icon('check')}` : `Continue ${icon('arrow')}`;
    prevBtn.disabled = index === 0;

    let hint = '';
    if (beat?.type === 'quiz' && !quizDone[index]) hint = 'Answer to continue';
    if (beat?.type === 'challenge' && isCapstone && challengeState[index] !== 'passed') hint = 'Pass the challenge to finish';
    hintEl.textContent = hint;
    nextBtn.disabled = (beat?.type === 'quiz' && !quizDone[index]) || (beat?.type === 'challenge' && isCapstone && challengeState[index] !== 'passed');
  }

  function go(i) {
    if (i < 0 || i >= beats.length) return;
    index = i;
    renderBeat();
    updateTrack();
    updateNav();
    root.querySelector('.lesson__top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* -------------------------------- beats --------------------------------- */

  function renderBeat() {
    const beat = beats[index];
    if (!beat) return;

    if (beat.type === 'concept') {
      host.innerHTML = `
        <div class="beat">
          <div class="beat__kind">${esc(beat.kicker || 'Concept')}</div>
          ${beat.title ? `<h3>${esc(beat.title)}</h3>` : ''}
          ${beat.html || ''}
        </div>`;
      return;
    }

    if (beat.type === 'code') {
      host.innerHTML = `<div class="beat">
        <div class="beat__kind">Code</div>
        ${beat.title ? `<h3>${esc(beat.title)}</h3>` : ''}
        ${codeBlock(beat)}
      </div>`;
      host.querySelector('[data-copy]')?.addEventListener('click', async () => {
        await copyText(beat.code || '');
        toast('Code copied', { iconName: 'copy' });
      });
      return;
    }

    if (beat.type === 'callout') {
      const v = beat.variant || 'tip';
      const ic = v === 'warn' ? 'alert' : v === 'insight' ? 'sparkles' : 'info';
      host.innerHTML = `<div class="beat">
        <div class="callout callout--${v}">
          <div class="callout__icon">${icon(ic)}</div>
          <div class="callout__body">${beat.html || ''}</div>
        </div>
      </div>`;
      return;
    }

    if (beat.type === 'quiz') {
      renderQuiz(beat);
      return;
    }

    if (beat.type === 'challenge') {
      renderChallenge(beat);
      return;
    }

    if (beat.type === 'feynman') {
      renderFeynman(beat);
      return;
    }

    if (beat.type === 'demo') {
      host.innerHTML = `<div class="beat">
        <div class="demo" id="demoHost"></div>
      </div>`;
      mountDemo(beat.demo, host.querySelector('#demoHost'));
      return;
    }

    host.innerHTML = `<div class="beat"><p>Unknown beat type: ${esc(beat.type)}</p></div>`;
  }

  function renderQuiz(beat) {
    const letters = ['A', 'B', 'C', 'D', 'E'];
    host.innerHTML = `
      <div class="beat">
        <div class="quiz">
          <div class="quiz__label">${icon('target')} Check yourself</div>
          <div class="quiz__q">${beat.q}</div>
          <div class="quiz__opts" id="opts">
            ${beat.options.map((o, i) => `
              <button class="opt" data-i="${i}">
                <span class="opt__key">${letters[i]}</span>
                <span>${o}</span>
              </button>`).join('')}
          </div>
          <div id="quizExplain"></div>
        </div>
      </div>`;

    const opts = host.querySelector('#opts');
    const explain = host.querySelector('#quizExplain');

    opts.querySelectorAll('.opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.i);
        if (quizDone[index]) return;
        if (i === beat.answer) {
          quizDone[index] = true;
          btn.classList.add('is-correct');
          opts.querySelectorAll('.opt').forEach((b) => (b.disabled = true));
          explain.innerHTML = `<div class="quiz__explain"><b>Correct.</b> ${beat.explain || ''}</div>`;
          const prevCorrect = store.state.quiz[lesson.id]?.correct || 0;
          store.recordQuiz(lesson.id, 1, 1);
          if (prevCorrect === 0) store.addXp(10, 'Quiz correct');
          updateNav();
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          explain.innerHTML = `<div class="quiz__explain is-bad"><b>Not quite.</b> Re-read the idea above and try again — the mistake is the lesson.</div>`;
          store.recordQuiz(lesson.id, 0, 1);
        }
      });
    });
  }

  function renderChallenge(beat) {
    const saved = localStorage.getItem(codeKey(index));
    const starter = saved || beat.starter || '';
    host.innerHTML = `
      <div class="beat">
        <div class="challenge">
          <div class="challenge__label">${icon('code')} Build it</div>
          <div class="challenge__prompt">${beat.prompt}</div>
          <div class="editor" id="editor">
            <div class="editor__bar">
              <span class="editor__name">main.py</span>
              <span class="spacer"></span>
              <button class="btn btn--primary btn--small" data-run>${icon('play')} Run</button>
            </div>
            <div class="editor__body">
              <div class="editor__gutter" id="gutter"></div>
              <div class="editor__wrap"><textarea id="code" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(starter)}</textarea></div>
            </div>
            <div class="editor__foot">
              <span class="hint">Ctrl + Enter to run</span>
              <button class="btn btn--small btn--ghost" data-hint>${icon('info')} Hint</button>
              <button class="btn btn--small btn--ghost" data-reset>Reset</button>
            </div>
            <div class="term" id="term" hidden></div>
          </div>
          <div class="checklist" id="checks">
            ${(beat.checks || []).map((c, i) => `<div class="check" data-check="${i}"><span class="check__box">✓</span><span>${esc(c.label)}</span></div>`).join('')}
          </div>
          <div id="hintBox"></div>
          <div id="challengeDone"></div>
        </div>
      </div>`;

    const ta = host.querySelector('#code');
    const gutter = host.querySelector('#gutter');
    const term = host.querySelector('#term');
    const runBtn = host.querySelector('[data-run]');
    const hintBox = host.querySelector('#hintBox');
    const doneBox = host.querySelector('#challengeDone');
    const checksEl = host.querySelector('#checks');

    const syncGutter = () => {
      const lines = ta.value.split('\n').length;
      gutter.innerHTML = Array.from({ length: Math.max(lines, 1) }, (_, i) => `<span>${i + 1}</span>`).join('');
    };
    const save = () => localStorage.setItem(codeKey(index), ta.value);

    syncGutter();
    ta.addEventListener('input', () => { syncGutter(); save(); });
    ta.addEventListener('scroll', () => { gutter.style.transform = `translateY(${-ta.scrollTop}px)`; });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 4;
        syncGutter(); save();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    });

    let hintLevel = store.state.challenges[lesson.id]?.hints || 0;

    host.querySelector('[data-hint]').addEventListener('click', () => {
      hintLevel = store.useHint(lesson.id);
      const full = beat.hint || 'Read the TODOs, run once, and let the error guide you.';
      const cut = Math.max(30, Math.floor(full.length * 0.55));
      const text = hintLevel <= 1
        ? 'Start with the TODO comments. Run the code once — the traceback tells you exactly where to look.'
        : hintLevel === 2
          ? full.slice(0, cut) + '…'
          : full;
      hintBox.innerHTML = `<div class="callout callout--tip" style="margin-top:14px"><div class="callout__icon">${icon('info')}</div><div class="callout__body"><b>Hint ${hintLevel}/3.</b> ${esc(text)}</div></div>`;
    });

    host.querySelector('[data-reset]').addEventListener('click', () => {
      ta.value = beat.starter || '';
      localStorage.removeItem(codeKey(index));
      syncGutter();
      term.hidden = true;
      doneBox.innerHTML = '';
      checksEl.querySelectorAll('.check').forEach((c) => c.classList.remove('is-pass'));
    });

    async function run() {
      const code = ta.value;
      if (!code.trim()) { toast('Write some code first', { type: 'bad', iconName: 'alert' }); return; }
      runBtn.disabled = true;
      runBtn.innerHTML = `${icon('refresh')} Running…`;
      term.hidden = false;
      term.innerHTML = `<div class="term__head"><span class="dot"></span> running</div><div class="term__empty">executing main.py…</div>`;
      try {
        const result = await runPython(code);
        const head = result.ok
          ? `<div class="term__head"><span class="dot"></span> exit ${result.exitCode} · ${result.ms}ms</div>`
          : `<div class="term__head"><span class="dot is-bad"></span> ${result.timedOut ? 'timed out' : `exit ${result.exitCode}`} · ${result.ms}ms</div>`;
        const out = result.stdout ? `<span class="ok">${esc(result.stdout)}</span>` : '';
        const err = result.stderr ? `<span class="err">${esc(result.stderr)}</span>` : '';
        term.innerHTML = head + `<pre>${out}${out && err ? '\n' : ''}${err || (!out && result.ok ? '<span class="meta">(no output)</span>' : '')}</pre>`;

        const checks = beat.checks || [];
        let allPass = checks.length ? true : result.ok;
        checks.forEach((c, i) => {
          const ok = evalCheck(c, result);
          if (!ok) allPass = false;
          checksEl.querySelector(`[data-check="${i}"]`)?.classList.toggle('is-pass', ok);
        });

        if (allPass) {
          const wasPassed = challengeState[index] === 'passed';
          challengeState[index] = 'passed';
          store.passChallenge(lesson.id);
          doneBox.innerHTML = `<div class="callout callout--tip" style="margin-top:14px"><div class="callout__icon">${icon('check')}</div><div class="callout__body"><b>Challenge passed.</b> That is the concept, running on your machine. ${isCapstone ? 'You can now finish the lesson.' : ''}</div></div>`;
          if (!wasPassed) {
            toast('Challenge passed <b>+25 XP</b>', { type: 'xp', iconName: 'bolt' });
            confetti(30);
            store.checkAchievements();
          }
          updateNav();
        } else {
          challengeState[index] = challengeState[index] || 'attempted';
          doneBox.innerHTML = `<div class="callout callout--warn" style="margin-top:14px"><div class="callout__icon">${icon('alert')}</div><div class="callout__body"><b>Not yet.</b> Check the output above and the checklist. One small fix at a time.</div></div>`;
          updateNav();
        }
      } catch (err) {
        term.innerHTML = `<div class="term__head"><span class="dot is-bad"></span> error</div><pre><span class="err">${esc(err.message || String(err))}</span></pre>`;
      } finally {
        runBtn.disabled = false;
        runBtn.innerHTML = `${icon('play')} Run`;
      }
    }

    runBtn.addEventListener('click', run);

    // restore passed state if they already did it
    if (store.state.challenges[lesson.id]?.passed) {
      challengeState[index] = 'passed';
      checksEl.querySelectorAll('.check').forEach((c) => c.classList.add('is-pass'));
      doneBox.innerHTML = `<div class="callout callout--tip" style="margin-top:14px"><div class="callout__icon">${icon('check')}</div><div class="callout__body"><b>Already passed.</b> Run it again if you want to experiment.</div></div>`;
    }
  }

  function renderFeynman(beat) {
    const saved = store.state.feynman[lesson.id] || '';
    host.innerHTML = `
      <div class="beat">
        <div class="feynman">
          <div class="feynman__label">${icon('brain')} Explain it back</div>
          <p>${esc(beat.prompt)}</p>
          <textarea id="feyn" placeholder="${esc(beat.placeholder || 'In my own words…')}">${esc(saved)}</textarea>
          <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12.5px;color:var(--text-3)">
            <span>Writing this is the retrieval practice. No grading.</span>
            <span id="feynCount">${saved.length} chars</span>
          </div>
        </div>
      </div>`;
    const ta = host.querySelector('#feyn');
    const count = host.querySelector('#feynCount');
    let t;
    ta.addEventListener('input', () => {
      count.textContent = `${ta.value.length} chars`;
      clearTimeout(t);
      t = setTimeout(() => store.saveFeynman(lesson.id, ta.value), 400);
    });
  }

  /* ------------------------------- completion ------------------------------ */

  function gate() {
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      if (b.type === 'quiz' && !quizDone[i]) return { ok: false, index: i, msg: 'Answer the quiz first' };
      if (b.type === 'challenge' && isCapstone && challengeState[i] !== 'passed') return { ok: false, index: i, msg: 'Pass the capstone challenge first' };
    }
    return { ok: true };
  }

  function complete() {
    const g = gate();
    if (!g.ok) {
      toast(g.msg, { type: 'bad', iconName: 'alert' });
      go(g.index);
      return;
    }
    const res = store.completeLesson(lesson.id);
    store.addTime((Date.now() - startedAt) / 1000);
    startedAt = Date.now();
    if (res.already) {
      handlers.onExit?.();
      return;
    }
    confetti(90);
    const ach = store.checkAchievements();
    const objectives = lesson.objectives || [];
    setTimeout(() => {
      modal({
        iconName: isCapstone ? 'trophy' : 'sparkles',
        title: isCapstone ? 'Capstone complete' : 'Lesson complete',
        sub: `<b style="color:var(--teal)">+${lesson.xp} XP</b> · Level ${store.level.index} ${store.level.name}`,
        stats: [
          { value: `+${lesson.xp}`, label: 'XP earned' },
          { value: String(Object.keys(store.state.completed).length), label: 'Lessons done' },
        ],
        actions: [
          { id: 'path', label: 'Back to path', onClick: () => handlers.onExit?.() },
          { id: 'next', label: 'Next lesson', primary: true, onClick: () => handlers.onNext?.() },
        ],
      });
      if (objectives.length) {
        const sub = document.querySelector('.modal__sub');
        if (sub) sub.innerHTML += `<div style="margin-top:16px;text-align:left;font-size:13.5px;color:var(--text-3)"><b style="color:var(--text)">Proof of skill</b><br>${objectives.map((o) => `✓ ${esc(o)}`).join('<br>')}</div>`;
      }
    }, 350);
    if (ach.length) {
      ach.forEach((a, i) => setTimeout(() => toast(`Achievement: <b>${a.name}</b>`, { type: 'xp', iconName: 'trophy' }), 900 + i * 600));
    }
  }

  nextBtn.addEventListener('click', () => {
    if (index === beats.length - 1) complete();
    else go(index + 1);
  });
  prevBtn.addEventListener('click', () => go(index - 1));
  root.querySelector('[data-back]').addEventListener('click', () => {
    store.addTime((Date.now() - startedAt) / 1000);
    handlers.onExit?.();
  });

  go(0);
  return () => {
    store.addTime((Date.now() - startedAt) / 1000);
  };
}
