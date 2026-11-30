import { act0 } from './act0.js';
import { act1 } from './act1.js';
import { act2 } from './act2.js';
import { act3 } from './act3.js';
import { act4 } from './act4.js';
import { act5 } from './act5.js';
import { act6 } from './act6.js';
import { act7 } from './act7.js';
import { act8 } from './act8.js';

export const acts = [act0, act1, act2, act3, act4, act5, act6, act7, act8];

export const allLessons = acts.flatMap((a) =>
  a.lessons.map((l) => ({ ...l, actId: a.id, actTitle: a.title, actTopic: a.topic || a.title, actNum: a.num, actColor: a.color }))
);

export const lessonById = Object.fromEntries(allLessons.map((l) => [l.id, l]));

export const totalMinutes = allLessons.reduce((s, l) => s + l.minutes, 0);
export const totalXp = allLessons.reduce((s, l) => s + l.xp, 0);

export const LEVELS = [
  { name: 'Apprentice', min: 0 },
  { name: 'Operator', min: 250 },
  { name: 'Builder', min: 600 },
  { name: 'Debugger', min: 1100 },
  { name: 'Shipper', min: 1800 },
  { name: 'Architect', min: 2600 },
  { name: 'Mentor', min: 3500 },
];

export function levelFor(xp) {
  let current = LEVELS[0];
  let next = null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].min) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const span = next ? next.min - current.min : 1;
  const into = xp - current.min;
  return {
    name: current.name,
    index: LEVELS.indexOf(current) + 1,
    next: next ? next.name : null,
    toNext: next ? next.min - xp : 0,
    pct: next ? Math.max(0, Math.min(100, (into / span) * 100)) : 100,
  };
}

/* --------------------------------------------------------------------------
 * Spaced-repetition cards. Each is a single retrieval prompt, not a summary.
 * ------------------------------------------------------------------------ */
export const flashcards = [
  { id: 'f01', act: '01', q: 'What is the "harness" in an agent system?', a: 'Everything that is not the model: prompts, tools, memory, loop, guardrails, logging. Most agent failures are harness failures.' },
  { id: 'f02', act: '01', q: 'Why does `except Exception: return None` cause pain in agent code?', a: 'It hides the failure until much later, where it is unrelated and hard to trace. Catch specific exceptions and let the rest surface.' },
  { id: 'f03', act: '01', q: 'Which HTTP codes should you retry? Which never?', a: 'Retry 429 and 5xx with exponential backoff + jitter. Never retry 4xx like 401/400 — they will fail identically.' },
  { id: 'f04', act: '01', q: 'Why put secrets in `.env` and not in code?', a: 'Code gets committed and shared; `.env` is gitignored. A leaked key must be rotated, not just deleted — history keeps it.' },
  { id: 'f05', act: '02', q: 'What does an LLM actually compute at each step?', a: 'A probability distribution over the next token. Pick one, append, repeat. No memory, no ground truth.' },
  { id: 'f06', act: '02', q: 'What does temperature actually change?', a: 'The sharpness/flatness of the next-token distribution. Low = stable, high = varied. Temperature 0 is not guaranteed deterministic.' },
  { id: 'f07', act: '02', q: 'Why does a 30-turn chat get expensive?', a: 'Every turn resends the entire history as input tokens, so cumulative cost grows roughly quadratically.' },
  { id: 'f08', act: '02', q: 'Name the four parts of a reliable prompt.', a: 'Role, task, format, constraints. If you cannot specify the format, you do not have a testable spec.' },
  { id: 'f09', act: '02', q: 'What should you do when model JSON fails to parse?', a: 'Strip fences, parse, validate, then feed the specific error back and retry a bounded number of times. Never eval() it.' },
  { id: 'f10', act: '02', q: 'What is the difference between system and user messages?', a: 'System = durable role and rules. User = the current request. Keeping them separate makes behavior easier to test and change.' },
  { id: 'f11', act: '03', q: 'Who executes a tool call — the model or your code?', a: 'Your code. The model only emits a structured request. You validate, execute, and return the result.' },
  { id: 'f12', act: '03', q: 'What are the four parts of a tool definition?', a: 'Name, description (written for the model), parameter JSON Schema, and the implementation function.' },
  { id: 'f13', act: '03', q: 'Why must every tool result include the matching `tool_call_id`?', a: 'The API pairs each result with the assistant message that requested it. A mismatch or reorder produces a 400.' },
  { id: 'f14', act: '03', q: 'What should the loop do when a tool errors?', a: 'Append an error string as the tool result so the model can recover. Do not crash, and do not silently skip.' },
  { id: 'f15', act: '03', q: 'Why do more tools often make an agent worse?', a: 'Tool-selection accuracy degrades as the menu grows. Start with 1–2 clear tools and add only when a task forces it.' },
  { id: 'f16', act: '03', q: 'What is MCP in one sentence?', a: 'A standard protocol for discovering and invoking tools, data, and prompts — USB-C for tool integrations. It does not replace function calling.' },
  { id: 'f17', act: '03', q: 'Why split read tools from write tools?', a: 'Least privilege. Reading is cheap; writing is irreversible. Separate tools let you gate the dangerous half behind approval.' },
  { id: 'f18', act: '04', q: 'What does an embedding represent?', a: 'A coordinate for meaning. Similar texts land close together. Similarity is not truth — contradictory facts can be close.' },
  { id: 'f19', act: '04', q: 'What is cosine similarity?', a: 'The angle between two vectors: dot product divided by the product of their norms. 1 = same direction, 0 = unrelated.' },
  { id: 'f20', act: '04', q: 'Why must index and query use the same embedding model?', a: 'Different models produce different vector spaces. Mixing them yields meaningless similarity — often silently.' },
  { id: 'f21', act: '04', q: 'What is RAG, in five steps?', a: 'Chunk documents, embed chunks, embed the question, rank by similarity, stuff the top chunks into the prompt with citations.' },
  { id: 'f22', act: '04', q: 'When should you skip RAG entirely?', a: 'When the corpus is small enough to fit in the prompt (~200k tokens / ~500 pages). Simpler and more accurate.' },
  { id: 'f23', act: '04', q: 'A RAG answer is wrong. What do you check first?', a: 'The retrieved chunks and scores. Most bad answers are bad retrieval, not a bad model.' },
  { id: 'f24', act: '04', q: 'What is context compaction, and when do you trigger it?', a: 'Summarizing a near-full window and continuing from the summary. Trigger around 65–75% utilization, before it breaks.' },
  { id: 'f25', act: '04', q: 'Why can a stale memory be worse than no memory?', a: 'The agent confidently defends an outdated fact. Memory needs timestamps, sources, expiry, and invalidation.' },
  { id: 'f26', act: '05', q: 'What distinguishes an agent from a chatbot?', a: 'A loop with a goal and a stopping condition. The agent takes steps until done or a bound is hit.' },
  { id: 'f27', act: '05', q: 'What are the three beats of ReAct?', a: 'Reason, act, observe — repeated, with each action conditioned on the last observation.' },
  { id: 'f28', act: '05', q: 'When should you choose a workflow over an agent?', a: 'When the path is stable and drawable as a flowchart. Workflows are cheaper, faster, and testable.' },
  { id: 'f29', act: '05', q: 'Name the five workflow patterns.', a: 'Prompt chaining, routing, parallelization, orchestrator–workers, evaluator–optimizer.' },
  { id: 'f30', act: '05', q: 'What four bounds does every agent need?', a: 'Max steps, cost ceiling, wall-clock timeout, and an explicit done predicate.' },
  { id: 'f31', act: '05', q: 'How do you detect a no-progress loop?', a: 'Hash (tool name, arguments) each step. A repeat, or oscillation A-B-A-B, means break and report.' },
  { id: 'f32', act: '05', q: 'Why cap reflection at one or two rounds?', a: 'Beyond that the model invents problems and rewrites good work. Reflection needs a check to judge improvement.' },
  { id: 'f33', act: '06', q: 'Name the four legitimate reasons to split into multiple agents.', a: 'Specialization, parallelism, context isolation, and separate permissions.' },
  { id: 'f34', act: '06', q: 'What is a supervisor pattern?', a: 'A coordinator decides which specialist runs next, holds the plan, and owns termination.' },
  { id: 'f35', act: '06', q: 'Why pass summaries instead of transcripts between agents?', a: 'Full transcripts explode context and cost. Each worker gets the task plus relevant distilled notes.' },
  { id: 'f36', act: '06', q: 'What is the biggest new failure mode in multi-agent systems?', a: 'Nobody owns "done". Two agents can ask each other for more work forever. Termination must be explicit.' },
  { id: 'f37', act: '06', q: 'What happened to AutoGen?', a: 'It was archived and is unmaintained. Read legacy code if needed; do not start new projects on it.' },
  { id: 'f38', act: '07', q: 'What is a golden set?', a: 'A small set of real tasks (8–20, then more) with known-good outcomes, including refusals, run on every change.' },
  { id: 'f39', act: '07', q: 'Difference between outcome and process evals?', a: 'Outcome = did the final answer meet the bar. Process = steps, tool calls, cost, latency, trajectory.' },
  { id: 'f40', act: '07', q: 'Why is prompt injection not fully preventable?', a: 'Models do not separate instructions from data. Any text the agent reads can contain instructions. Bound the blast radius instead.' },
  { id: 'f41', act: '07', q: 'Name four guardrails worth shipping.', a: 'Read/write split, allow-lists, human approval for irreversible actions, idempotency. Plus spend caps and audit logs.' },
  { id: 'f42', act: '07', q: 'What is a trace, versus a log?', a: 'A tree of the run: each step with timing, tokens, args, result, status. A log is a flat line; a trace shows the shape.' },
  { id: 'f43', act: '07', q: 'Why track p95 instead of average latency?', a: 'Averages hide outliers. p95 shows what one in twenty users actually feels.' },
  { id: 'f44', act: '07', q: 'If each step is 95% reliable, what is a 20-step run?', a: 'About 36% (0.95^20). Reliability multiplies; long horizons are a math problem.' },
  { id: 'f45', act: '07', q: 'Name four levers that actually reduce cost.', a: 'Model routing, prompt caching, smaller context, fewer steps. Prompt wording tweaks are noise next to these.' },
  { id: 'f46', act: '07', q: 'Why is a rate limit not a spend cap?', a: 'Rate limits control speed. A runaway loop can still burn the monthly budget. You need per-run and per-day dollar ceilings.' },
  { id: 'f47', act: '08', q: 'What belongs at the API boundary of an agent service?', a: 'Typed request validation, timeouts, error mapping, rate limits, and a run id for tracing.' },
  { id: 'f48', act: '08', q: 'What is the streaming gotcha for chat history?', a: 'Accumulate chunks and commit the message once at the end. Never append each fragment as a separate message.' },
  { id: 'f49', act: '08', q: 'When do you need durable execution?', a: 'When runs are long and expensive and must survive a process crash. Checkpoint each step so a restart resumes.' },
  { id: 'f50', act: '08', q: 'What is the senior interview question in this field?', a: '"Should this be an agent at all?" If a workflow or a single call suffices, build that and explain why.' },
  { id: 'f51', act: '08', q: 'What should every portfolio project show?', a: 'One-sentence purpose, architecture, eval numbers, cost and p95, what failed and how you fixed it, and a demo.' },
  { id: 'f52', act: '08', q: 'What is the 30-day plan after this course?', a: 'Week 1 rebuild the loop. Week 2 RAG + evals. Week 3 guardrails + traces. Week 4 deploy and write the README with numbers.' },
];

export const achievements = [
  { id: 'first-step', icon: '◈', name: 'First Light', desc: 'Complete your first lesson' },
  { id: 'first-code', icon: '⌘', name: 'Hands On', desc: 'Pass a code challenge' },
  { id: 'streak-3', icon: '🔥', name: 'Three in a Row', desc: 'Reach a 3-day streak' },
  { id: 'streak-7', icon: '⚡', name: 'Week One', desc: 'Reach a 7-day streak' },
  { id: 'act-clear', icon: '◆', name: 'Act Cleared', desc: 'Finish every lesson in an act' },
  { id: 'capstone', icon: '★', name: 'Capstone', desc: 'Complete a capstone project' },
  { id: 'reviewer', icon: '↻', name: 'Recall', desc: 'Review 10 cards' },
  { id: 'graduate', icon: '✦', name: 'Graduate', desc: `Complete all ${allLessons.length} lessons` },
];

export const demos = ['tokenizer', 'temperature', 'contextcost', 'embedding', 'toolsurface', 'toolloop', 'react', 'contextbudget', 'compaction', 'reliability', 'trace'];
