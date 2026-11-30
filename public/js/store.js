import { allLessons, acts, levelFor, flashcards, achievements } from './data/index.js';

const KEY = 'nova.academy.v1';
const DAY = 86400000;

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayKey() {
  return todayKey(new Date(Date.now() - DAY));
}

function defaultState() {
  return {
    version: 1,
    xp: 0,
    completed: {},
    challenges: {},
    quiz: {},
    feynman: {},
    notes: {},
    skipped: {},
    placementDone: false,
    reviews: {},
    reviewCount: 0,
    streak: { current: 0, best: 0, lastDay: null, freezes: 2, history: {} },
    quests: { date: todayKey(), lesson: false, challenge: false, reviews: 0 },
    achievements: {},
    time: { total: 0, perDay: {} },
    lastLesson: null,
    settings: { weeklyGoal: 5, name: '', sound: true },
    onboarded: false,
    startedAt: Date.now(),
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.rolloverDay();
    this.saveSoon = this.debounce(() => this.save(), 250);
  }

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        streak: { ...base.streak, ...(parsed.streak || {}) },
        quests: { ...base.quests, ...(parsed.quests || {}) },
        time: { ...base.time, ...(parsed.time || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return defaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch {}
  }

  debounce(fn, ms) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try { fn(this.state); } catch {}
    }
  }

  commit() {
    this.rolloverDay();
    this.saveSoon();
    this.emit();
  }

  /* ------------------------------ day / streak ---------------------------- */

  rolloverDay() {
    const today = todayKey();
    if (this.state.quests.date !== today) {
      this.state.quests = { date: today, lesson: false, challenge: false, reviews: 0 };
    }
  }

  touchStreak() {
    const s = this.state.streak;
    const today = todayKey();
    if (s.lastDay === today) {
      s.history[today] = (s.history[today] || 0) + 1;
      return;
    }
    const yest = yesterdayKey();
    if (s.lastDay === yest) {
      s.current += 1;
    } else if (s.lastDay && s.freezes > 0) {
      // a single missed day is auto-repaired by a freeze
      s.freezes -= 1;
      s.current += 1;
    } else {
      s.current = 1;
    }
    s.lastDay = today;
    s.best = Math.max(s.best, s.current);
    s.history[today] = (s.history[today] || 0) + 1;
  }

  repairStreak() {
    const s = this.state.streak;
    if (s.freezes <= 0) return false;
    s.freezes -= 1;
    s.current = Math.max(1, s.current);
    s.lastDay = todayKey();
    this.commit();
    return true;
  }

  /* ------------------------------- progress ------------------------------- */

  get level() { return levelFor(this.state.xp); }

  isComplete(id) { return !!this.state.completed[id]; }

  isSkipped(id) { return !!this.state.skipped[id]; }

  isDoneOrSkipped(id) { return this.isComplete(id) || this.isSkipped(id); }

  skippedCount() { return Object.keys(this.state.skipped).length; }

  setSkipped(ids) {
    const at = Date.now();
    for (const id of ids) if (!this.state.completed[id]) this.state.skipped[id] = { at };
    this.state.placementDone = true;
    this.commit();
    return Object.keys(this.state.skipped).length;
  }

  clearSkipped() {
    this.state.skipped = {};
    this.commit();
  }

  saveNote(id, text) {
    this.state.notes[id] = text;
    this.saveSoon();
  }

  isUnlocked(lesson) {
    // First lesson of each act is unlocked when the previous act's first lesson is done;
    // within an act, unlock sequentially.
    const act = acts.find((a) => a.id === lesson.actId || a.lessons.some((l) => l.id === lesson.id));
    if (!act) return false;
    const actIndex = acts.indexOf(act);
    const idx = act.lessons.findIndex((l) => l.id === lesson.id);
    if (idx > 0) {
      return this.isDoneOrSkipped(act.lessons[idx - 1].id);
    }
    if (actIndex === 0) return true;
    const prev = acts[actIndex - 1];
    // unlock next act when the previous act's first 3 lessons are done or skipped
    return prev.lessons.slice(0, 3).every((l) => this.isDoneOrSkipped(l.id));
  }

  nextLesson() {
    for (const act of acts) {
      for (const l of act.lessons) {
        if (!this.isDoneOrSkipped(l.id)) {
          if (!this.isUnlocked(l)) return null;
          return allLessons.find((x) => x.id === l.id) || l;
        }
      }
    }
    return null;
  }

  actProgress(actId) {
    const act = acts.find((a) => a.id === actId);
    if (!act) return { done: 0, total: 0, pct: 0 };
    const done = act.lessons.filter((l) => this.isComplete(l.id)).length;
    return { done, total: act.lessons.length, pct: (done / act.lessons.length) * 100 };
  }

  overall() {
    const done = Object.keys(this.state.completed).length;
    return { done, total: allLessons.length, pct: (done / allLessons.length) * 100 };
  }

  /* --------------------------------- xp ----------------------------------- */

  addXp(amount, reason) {
    const before = this.level.index;
    this.state.xp += amount;
    const after = this.level.index;
    this.touchStreak();
    this.commit();
    return { leveledUp: after > before, level: this.level, gained: amount, reason };
  }

  completeLesson(id) {
    if (this.state.completed[id]) return { already: true };
    const lesson = allLessons.find((l) => l.id === id);
    if (!lesson) return { already: true };
    this.state.completed[id] = { at: Date.now(), xp: lesson.xp };
    this.state.lastLesson = id;
    this.state.quests.lesson = true;
    const res = this.addXp(lesson.xp, 'Lesson complete');
    return { ...res, lesson };
  }

  passChallenge(id) {
    const rec = this.state.challenges[id] || { passed: false, attempts: 0, hints: 0 };
    rec.attempts += 1;
    const first = !rec.passed;
    if (first) {
      rec.passed = true;
      this.state.quests.challenge = true;
      this.addXp(25, 'Challenge passed');
    }
    this.state.challenges[id] = rec;
    this.commit();
    return { first };
  }

  useHint(id) {
    const rec = this.state.challenges[id] || { passed: false, attempts: 0, hints: 0 };
    rec.hints = Math.min(3, (rec.hints || 0) + 1);
    this.state.challenges[id] = rec;
    this.commit();
    return rec.hints;
  }

  recordQuiz(id, correct, total) {
    const prev = this.state.quiz[id] || { correct: 0, total: 0 };
    this.state.quiz[id] = { correct: prev.correct + correct, total: prev.total + total };
    this.commit();
  }

  saveFeynman(id, text) {
    this.state.feynman[id] = text;
    this.saveSoon();
  }

  /* -------------------------------- reviews -------------------------------- */

  cardState(id) {
    return this.state.reviews[id] || { ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 };
  }

  dueCards() {
    const now = Date.now();
    const due = [];
    const fresh = [];
    for (const card of flashcards) {
      const st = this.state.reviews[card.id];
      if (!st) fresh.push(card);
      else if (st.due <= now) due.push(card);
    }
    return { due, fresh };
  }

  gradeCard(id, grade) {
    const st = this.cardState(id);
    let interval = st.interval || 0;
    let ease = st.ease || 2.5;
    if (grade === 'again') {
      interval = 0;
      ease = Math.max(1.3, ease - 0.2);
      st.lapses = (st.lapses || 0) + 1;
      st.reps = 0;
    } else if (grade === 'hard') {
      interval = Math.max(1, Math.round(interval * 1.2) || 1);
      ease = Math.max(1.3, ease - 0.05);
      st.reps = (st.reps || 0) + 1;
    } else {
      if (st.reps === 0) interval = 1;
      else if (st.reps === 1) interval = 3;
      else interval = Math.min(120, Math.round(Math.max(1, interval) * ease));
      st.reps = (st.reps || 0) + 1;
    }
    st.ease = ease;
    st.interval = interval;
    st.due = Date.now() + (grade === 'again' ? 10 * 60000 : interval * DAY);
    st.last = Date.now();
    this.state.reviews[id] = st;
    this.state.reviewCount += 1;
    this.state.quests.reviews += 1;
    this.addXp(8, 'Review');
    return st;
  }

  /* -------------------------------- time ----------------------------------- */

  addTime(seconds) {
    if (!seconds || seconds < 1) return;
    const s = Math.round(seconds);
    this.state.time.total += s;
    const key = todayKey();
    this.state.time.perDay[key] = (this.state.time.perDay[key] || 0) + s;
    this.saveSoon();
  }

  /* ----------------------------- achievements ------------------------------ */

  checkAchievements() {
    const earned = [];
    const s = this.state;
    const done = Object.keys(s.completed).length;
    const give = (id) => {
      if (!s.achievements[id]) {
        s.achievements[id] = Date.now();
        earned.push(achievements.find((a) => a.id === id));
      }
    };
    if (done >= 1) give('first-step');
    if (Object.values(s.challenges).some((c) => c.passed)) give('first-code');
    if (s.streak.current >= 3 || s.streak.best >= 3) give('streak-3');
    if (s.streak.current >= 7 || s.streak.best >= 7) give('streak-7');
    if (s.reviewCount >= 10) give('reviewer');
    if (acts.some((a) => a.lessons.every((l) => this.isComplete(l.id)))) give('act-clear');
    if (allLessons.some((l) => l.capstone && this.isComplete(l.id))) give('capstone');
    if (done >= allLessons.length) give('graduate');
    if (earned.length) this.commit();
    return earned.filter(Boolean);
  }

  reset() {
    localStorage.removeItem(KEY);
    this.state = defaultState();
    this.commit();
  }
}

export const store = new Store();
export { todayKey };
