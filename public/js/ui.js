/* UI primitives: icons, toasts, modal, confetti, agent orb. */

const ICONS = {
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3.2"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 3l3 3M14 6l3 3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8A3 3 0 0 0 8 18a3 3 0 0 0 4 2V4a3 3 0 0 0-3 0z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8A3 3 0 0 1 16 18a3 3 0 0 1-4 2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
  braces: '<path d="M8 3H6a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2M16 3h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  wrench: '<path d="M14.5 6a4.5 4.5 0 0 0-6 6L3 17.5 6.5 21l5.5-5.5a4.5 4.5 0 0 0 6-6l-3 3-3-3 3-3z"/>',
  loop: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0V8zM12 18v4"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  vector: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M6.4 17.6L17.6 6.4"/><path d="M5 5h5M5 5v5M19 19h-5M19 19v-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14a6 6 0 0 1 3 5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
  activity: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  gauge: '<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 12l5-4"/><circle cx="12" cy="12" r="1.5"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  rocket: '<path d="M14 4c3-2 6-1 6-1s1 3-1 6l-5 5-4-4 4-6z"/><path d="M9 10l-4 1-2 3 4 1M14 15l-1 4-3 2-1-4"/><circle cx="15.5" cy="8.5" r="1.4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.2 5.8L8 16l2.2-5.8L16 8z"/>',
  home: '<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10z"/>',
  map: '<path d="M9 3L3 5v16l6-2 6 2 6-2V3l-6 2-6-2z"/><path d="M9 3v16M15 5v16"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5.5-4-7.5-1 2-2 3-3 3 0-3-1.5-6-3-8-1 4-4 7-4 12.5C5 19.3 8 22 12 22z"/>',
  bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  chevronLeft: '<path d="M15 6l-6 6 6 6"/>',
  play: '<path d="M6 4l14 8-14 8V4z"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17.5h.01"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4V4z"/><path d="M20 4h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3V4z"/>',
  trophy: '<path d="M8 3h8v5a4 4 0 0 1-8 0V3z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 12v5M8 21h8M10 17h4v4h-4z"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M19 15l.9 2.3L22 18l-2.1.8L19 21l-.9-2.2L16 18l2.1-.7L19 15z"/>',
  book2: '<path d="M3 5a3 3 0 0 1 3-2h6v18H6a3 3 0 0 1-3-3V5z"/><path d="M21 5a3 3 0 0 0-3-2h-6v18h6a3 3 0 0 0 3-3V5z"/>',
  hash: '<path d="M10 3L8 21M16 3l-2 18M4 9h16M3 15h16"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 8l12 10M20 6L8 16"/>',
};

export function icon(name, cls = '') {
  const path = ICONS[name] || ICONS.spark;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function fmtMinutes(m) {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}

export function fmtTime(sec) {
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function fmtNum(n) {
  return new Intl.NumberFormat('en-US').format(n);
}

export function dayLabel(offset = 0) {
  const d = new Date(Date.now() + offset * 86400000);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/* ------------------------------- toasts ---------------------------------- */

let toastHost;
export function toast(message, { type = 'info', iconName = null, duration = 3600 } = {}) {
  toastHost = toastHost || document.getElementById('toasts');
  if (!toastHost) return;
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  const ic = iconName || (type === 'xp' ? 'bolt' : type === 'bad' ? 'alert' : 'sparkles');
  el.innerHTML = `<div class="toast__icon">${icon(ic)}</div><div>${message}</div>`;
  toastHost.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 320);
  }, duration);
}

/* -------------------------------- modal ---------------------------------- */

export function modal({ iconName = 'trophy', title, sub, stats = [], actions = [] }) {
  const root = document.getElementById('modal');
  if (!root) return;
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal__icon">${icon(iconName)}</div>
      <h2 class="modal__title">${title}</h2>
      <p class="modal__sub">${sub || ''}</p>
      ${stats.length ? `<div class="modal__stats">${stats.map((s) => `<div class="modal__stat"><b>${s.value}</b><span>${s.label}</span></div>`).join('')}</div>` : ''}
      <div class="modal__actions">${actions.map((a) => `<button class="btn ${a.primary ? 'btn--primary' : ''}" data-modal-action="${a.id}">${a.label}</button>`).join('')}</div>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  root.querySelectorAll('[data-modal-action]').forEach((b) => {
    b.addEventListener('click', () => {
      const a = actions.find((x) => x.id === b.dataset.modalAction);
      close();
      a?.onClick?.();
    });
  });
  root.addEventListener('click', (e) => { if (e.target === root) close(); }, { once: true });
  return close;
}

/* ------------------------------- confetti -------------------------------- */

export function confetti(count = 70) {
  const host = document.getElementById('confetti');
  if (!host) return;
  const colors = ['#e0683a', '#b98a3e', '#d9a441', '#8a9b6b', '#b98a3e', '#8fa96b'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const size = 5 + Math.random() * 7;
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `-20px`;
    p.style.width = `${size}px`;
    p.style.height = `${size * (Math.random() > 0.5 ? 1 : 0.5)}px`;
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
    p.style.animationDelay = `${Math.random() * 0.4}s`;
    p.style.opacity = `${0.6 + Math.random() * 0.4}`;
    host.appendChild(p);
    setTimeout(() => p.remove(), 3600);
  }
}

/* ------------------------------- agent orb ------------------------------- */

export function agentOrb(unlockedActs = 0, complete = 0, total = 1) {
  const pct = Math.max(0, Math.min(1, complete / Math.max(1, total)));
  const nodes = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const r = 118;
    const x = 150 + Math.cos(angle) * r;
    const y = 150 + Math.sin(angle) * r;
    const on = i < unlockedActs;
    nodes.push(`
      <g class="orb-part ${on ? '' : 'is-locked'}">
        <line x1="150" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(224,104,58,0.18)" stroke-width="1"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 5.5 : 4}" fill="${on ? '#e0683a' : '#3a3125'}" stroke="${on ? 'rgba(224,104,58,0.6)' : 'rgba(185,138,62,0.2)'}" stroke-width="1.2"/>
        ${on ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="none" stroke="rgba(224,104,58,0.18)" stroke-width="1"/>` : ''}
      </g>`);
  }
  return `
  <div class="orb-wrap">
    <div class="orb-glow"></div>
    <svg class="orb-svg" viewBox="0 0 300 300" aria-hidden="true">
      <defs>
        <radialGradient id="coreGrad" cx="42%" cy="36%">
          <stop offset="0%" stop-color="#f3d9ad"/>
          <stop offset="45%" stop-color="#e0683a"/>
          <stop offset="100%" stop-color="#c2522b"/>
        </radialGradient>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0683a" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#b98a3e" stop-opacity="0.25"/>
        </linearGradient>
        <filter id="softGlow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx="150" cy="150" r="132" fill="none" stroke="rgba(185,138,62,0.12)" stroke-width="1"/>
      <g class="orb-ring orb-ring--outer">
        <circle cx="150" cy="150" r="132" fill="none" stroke="url(#ringGrad)" stroke-width="1.4" stroke-dasharray="1 7" stroke-linecap="round"/>
      </g>
      <g class="orb-ring orb-ring--mid">
        <circle cx="150" cy="150" r="98" fill="none" stroke="rgba(185,138,62,0.28)" stroke-width="1"/>
      </g>
      <g class="orb-ring orb-ring--dash">
        <circle cx="150" cy="150" r="78" fill="none" stroke="rgba(224,104,58,0.32)" stroke-width="1.2" stroke-dasharray="2 12"/>
      </g>
      <circle cx="150" cy="150" r="60" fill="none" stroke="rgba(224,104,58,0.14)" stroke-width="1"/>
      <g class="orb-core">
        <circle cx="150" cy="150" r="46" fill="url(#coreGrad)" filter="url(#softGlow)" opacity="0.95"/>
        <circle cx="150" cy="150" r="46" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
        <circle cx="150" cy="150" r="20" fill="#33190d" opacity="0.85"/>
        <circle cx="150" cy="150" r="8" fill="#f3d9ad"/>
      </g>
      <circle cx="150" cy="150" r="56" fill="none" stroke="rgba(224,104,58,0.5)" stroke-width="2.5"
        stroke-dasharray="${(2 * Math.PI * 56).toFixed(1)}"
        stroke-dashoffset="${(2 * Math.PI * 56 * (1 - pct)).toFixed(1)}"
        stroke-linecap="round" transform="rotate(-90 150 150)"/>
      ${nodes.join('')}
    </svg>
    <div class="orb-label">NOVA · ${Math.round(pct * 100)}% assembled</div>
  </div>`;
}

export function ring(pct, size = 64, stroke = 6) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(185,138,62,0.12)" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e0683a" stroke-width="${stroke}"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" stroke-linecap="round"
        style="transition:stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)"/>
    </svg>
    <span class="ring__val" style="font-size:${size * 0.24}px">${Math.round(pct)}%</span>
  </div>`;
}

export function apiUrl(path) {
  const base = (localStorage.getItem('nova.apiBase') || '').replace(/\/$/, '');
  return base + path;
}

export function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove();
  return Promise.resolve();
}
