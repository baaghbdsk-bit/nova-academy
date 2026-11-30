// ACT 08 — LAUNCH. Give NOVA a life: ship it, watch it, and know what to build next.
export const act8 = {
  id: 'act-8',
  num: '08',
  title: 'LAUNCH',
  codename: 'Production',
  topic: 'Streaming, deployment, cost, latency, and durable runs you can operate',
  skills: ['Streaming & FastAPI', 'Deploy & monitor', 'Cost & latency'],
  desc: 'From notebook to service: streaming, deployment, monitoring, and the judgment to know when not to build an agent at all.',
  color: 'teal',
  lessons: [
    {
      id: 'a8l1',
      title: 'From notebook to service',
      subtitle: 'FastAPI, streaming, timeouts, and typed boundaries.',
      minutes: 24,
      xp: 75,
      icon: 'server',
      objectives: ['Wrap an agent in an HTTP endpoint', 'Stream tokens without corrupting state', 'Set timeouts and typed inputs'],
      beats: [
        {
          type: 'concept',
          kicker: 'The wrapper',
          title: 'A service is a thin shell around the loop you already built.',
          html: `<p>You don't rewrite the agent to deploy it. You put a typed endpoint in front, handle errors, and stream the output so the user isn't staring at a spinner.</p>
          <p>The boundary is where validation lives: reject bad input before it costs a token.</p>`,
        },
        {
          type: 'code',
          name: 'api.py',
          caption: 'A complete, honest endpoint. Note the timeout and the typed request.',
          code: `from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()

class Ask(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

@app.post("/ask")
def ask(body: Ask):
    try:
        answer = run_agent(body.question)
        return {"answer": answer}
    except TimeoutError:
        raise HTTPException(504, "agent timed out")
    except Exception:
        raise HTTPException(500, "agent failed")

@app.post("/stream")
def stream(body: Ask):
    def gen():
        for token in run_agent_stream(body.question):
            yield token
    return StreamingResponse(gen(), media_type="text/plain")`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Streaming gotcha:</b> accumulate chunks and commit the message once at the end. Appending every fragment as a separate assistant message corrupts the history and breaks tool calls. Also, streams are not retried — a dropped connection leaves a partial message.`,
        },
        {
          type: 'concept',
          kicker: 'Timeouts',
          title: 'Every external call needs a deadline.',
          html: `<p>An LLM call can hang. A tool can hang. Without timeouts, one slow dependency holds a worker forever and your service falls over under modest load.</p>
          <p>Set a per-call timeout, a per-run deadline, and return a clear 504. A fast failure the user can retry beats an infinite spinner.</p>`,
        },
        {
          type: 'quiz',
          q: 'Where should input validation happen in a deployed agent?',
          options: [
            'Only in the prompt.',
            'At the API boundary, before any model call, with typed models.',
            'After the model responds.',
            'In the frontend only.',
          ],
          answer: 1,
          explain: `Yes. Validate at the edge: reject empty, oversized, or malformed input before spending tokens. The prompt is not a validator.`,
        },
      ],
    },

    {
      id: 'a8l2',
      title: 'Deploy, monitor, iterate',
      subtitle: 'Secrets, limits, durable runs, and the dashboards that keep you honest.',
      minutes: 22,
      xp: 70,
      icon: 'rocket',
      objectives: ['Keep secrets out of the image', 'Add rate limits and spend caps', 'Know when you need durable execution'],
      beats: [
        {
          type: 'concept',
          kicker: 'The checklist',
          title: 'Seven things before a public URL.',
          html: `<ol>
            <li>Secrets from the environment, never the image or the repo.</li>
            <li>Rate limits per user and per IP.</li>
            <li>Per-run and per-day spend caps.</li>
            <li>Timeouts on every external call.</li>
            <li>Structured logs and traces with run ids.</li>
            <li>A health check and a rollback plan.</li>
            <li>An eval run in CI before deploy.</li>
          </ol>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Durable execution</b> matters when a run is long and expensive. If the process dies at minute 40, a checkpoint lets it resume instead of restarting. LangGraph checkpointers, Temporal, and DBOS all solve this. Short chat requests don't need it.`,
        },
        {
          type: 'concept',
          kicker: 'Monitoring',
          title: 'Watch four numbers, not forty.',
          html: `<ul>
            <li><strong>Success rate</strong> per task type — the only number that matters most.</li>
            <li><strong>p95 latency</strong> — what users feel.</li>
            <li><strong>Cost per successful task</strong> — not per call.</li>
            <li><strong>Tool error rate</strong> — usually the real culprit.</li>
          </ul>
          <p>Alert on changes, not absolutes. "Cost per task up 40% week over week" is actionable; "cost is $12" is not.</p>`,
        },
        {
          type: 'concept',
          kicker: 'Sandboxes',
          title: 'If the agent writes or runs code, sandbox it.',
          html: `<p>Generated code is untrusted code. Run it in an isolated environment with no network by default, a CPU/memory cap, and a timeout. Never on the same machine as your secrets.</p>
          <p>This applies to data analysis agents, coding agents, and anything with a "run this" button.</p>`,
        },
        {
          type: 'quiz',
          q: 'A long-running agent dies at minute 40 and restarts from scratch. What is the right fix?',
          options: [
            'Increase the timeout.',
            'Add durable checkpoints so the run resumes from the last completed step.',
            'Use a faster model.',
            'Split it into more agents.',
          ],
          answer: 1,
          explain: `Yes. Long runs need durable state, not just patience. Checkpoint each step so a crash costs one step, not forty minutes.`,
        },
      ],
    },

    {
      id: 'a8l3',
      title: 'The senior signal',
      subtitle: 'Judgment: when not to build an agent, and what to show when you do.',
      minutes: 20,
      xp: 70,
      icon: 'compass',
      objectives: ['Answer "should this be an agent?"', 'Build a portfolio that proves skill', 'Plan your next 30 days'],
      beats: [
        {
          type: 'concept',
          kicker: 'Judgment',
          title: 'The best engineers say "no agent" more often than "yes".',
          html: `<p>The question that separates seniors from demo-builders: <strong>"Should this be an agent at all?"</strong></p>
          <p>If the task has a stable path, build a workflow. If one call plus a good prompt works, do that. If a database query answers it, skip the model. Autonomy is a cost you pay for flexibility — don't pay it when you don't need it.</p>`,
        },
        {
          type: 'concept',
          kicker: 'Portfolio',
          title: 'Three projects beat thirty tutorials.',
          html: `<p>For each project, show:</p>
          <ul>
            <li>What it does, in one sentence</li>
            <li>An architecture sketch</li>
            <li>Eval numbers (pass rate, cost per task, p95)</li>
            <li><strong>What failed and how you fixed it</strong> — this is the part interviewers remember</li>
            <li>A two-minute demo</li>
          </ul>
          <p>Framework names are not the signal. "I caught a regression with my eval set and fixed it" is.</p>`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Your 30-day plan:</b> week 1 — rebuild the tool loop from a blank file. Week 2 — add RAG with citations and an eval set. Week 3 — add guardrails and a trace. Week 4 — deploy it and write the README with numbers. That is a portfolio.`,
        },
        {
          type: 'concept',
          kicker: 'Keep learning',
          title: 'Read primary sources, not tutorials.',
          html: `<p>Tutorials age in weeks. The durable sources are the design essays and specs: Anthropic's <em>Building Effective Agents</em> and <em>Effective Context Engineering</em>, the MCP spec, the OWASP LLM and Agentic top-ten lists, and the docs of whichever framework you chose.</p>
          <p>When a new framework appears, ask what loop it wraps. You'll be able to read it in an afternoon.</p>`,
        },
        {
          type: 'quiz',
          q: 'A stakeholder asks for a "fully autonomous multi-agent system" to answer FAQs from a 20-page doc. What is the best response?',
          options: [
            'Build the multi-agent system — they asked for it.',
            'Propose a single retrieval call over the doc, with citations, and explain why it is cheaper and more reliable.',
            'Refuse the project.',
            'Build it with five agents to be safe.',
          ],
          answer: 1,
          explain: `Yes. A 20-page doc fits in context; one grounded call with citations beats a swarm. Explaining the trade-off — cost, reliability, debuggability — is the senior move.`,
        },
        {
          type: 'feynman',
          prompt: 'Write your answer to "Should this be an agent?" as a checklist you could use on a real project.',
          placeholder: 'First I ask if the path is stable… then I check the cost of a wrong action… and I only add autonomy when…',
        },
      ],
    },

    {
      id: 'a8cap',
      title: 'Capstone · Ship NOVA',
      subtitle: 'The final build: a working agent with tools, memory, evals, guardrails, and a trace.',
      minutes: 90,
      xp: 250,
      icon: 'target',
      capstone: true,
      objectives: ['Combine every capability into one runnable agent', 'Prove it with evals', 'Write the README that tells the story'],
      beats: [
        {
          type: 'concept',
          kicker: 'The final proof',
          title: 'One agent. Every wire you built.',
          html: `<p>This is the graduation exercise. Build a small agent that:</p>
          <ul>
            <li>takes a task and a <strong>plan</strong></li>
            <li>uses at least <strong>two tools</strong></li>
            <li>retrieves from a small <strong>knowledge base</strong></li>
            <li>has a <strong>step and cost budget</strong></li>
            <li>logs a <strong>trace</strong></li>
            <li>refuses when it should</li>
          </ul>
          <p>It doesn't need to be impressive. It needs to be <em>honest</em> — and to run.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Assemble the final agent. It must: (1) retrieve the best note for a question, (2) use a calculator tool for any arithmetic, (3) respect a 4-step budget, (4) print a trace, and (5) print <code>SHIPPED</code> at the end. Run it on the sample question.`,
          starter: `import nova

NOTES = [
    {"id": "pricing", "text": "The pro plan costs 20 dollars per month."},
    {"id": "limits",  "text": "The free plan allows 100 requests per day."},
]
index = [(n, nova.embed(n["text"])) for n in NOTES]

def retrieve(q, k=1):
    qv = nova.embed(q)
    ranked = sorted(((nova.cosine(qv, v), n) for n, v in index), reverse=True, key=lambda p: p[0])
    return ranked[:k]

def calculator(expr: str) -> float:
    # Safe-ish for this exercise: only digits and operators
    if any(c not in "0123456789+-*/(). " for c in expr):
        raise ValueError("invalid expression")
    return eval(expr)  # sandboxed exercise only

def run(task: str) -> None:
    trace = []
    for step in range(4):
        # TODO: on step 0 retrieve, on step 1 calculate if the task needs it,
        # otherwise stop. Append to trace each step.
        pass
    # TODO: print the trace and "SHIPPED"

run("what does the pro plan cost for 3 months?")`,
          checks: [
            { label: 'Prints a trace', type: 'stdout_contains', value: 'trace' },
            { label: 'Uses the calculator', type: 'stdout_contains', value: '60' },
            { label: 'Prints SHIPPED', type: 'stdout_contains', value: 'SHIPPED' },
          ],
          hint: 'Step 0: hit = retrieve(task)[0]; trace.append(("retrieve", hit[1]["id"])). Step 1: amount = calculator("20*3"); trace.append(("calc", amount)). Step 2: print("trace:", trace); print("SHIPPED"); break.',
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>You built this.</b> Every capability in this capstone came from an act: the loop (03), retrieval (04), planning and budgets (05), the trace (07), and the honesty to stop (05). The model was always the easy part.`,
        },
        {
          type: 'quiz',
          q: 'What is the single best evidence that you understand agentic AI?',
          options: [
            'Knowing the names of five frameworks.',
            'Being able to rebuild the tool loop from scratch and explain each failure mode.',
            'Having watched many tutorials.',
            'Using the largest model available.',
          ],
          answer: 1,
          explain: `Yes. The loop plus failure literacy is the durable skill. Frameworks change; the loop and its failure modes don't.`,
        },
        {
          type: 'feynman',
          prompt: 'Final reflection: what can you build now that you could not build when you started? Be specific.',
          placeholder: 'When I started I could… now I can… the thing that finally clicked was…',
        },
      ],
    },
  ],
};
