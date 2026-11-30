// ACT 05 — MIND. Give NOVA agency: planning, ReAct, and the discipline of stopping.
export const act5 = {
  id: 'act-5',
  num: '05',
  title: 'MIND',
  codename: 'Agency',
  topic: 'Planning, ReAct, and the stopping rules that keep autonomy from becoming chaos',
  skills: ['ReAct loop', 'Planning vs reacting', 'Stopping conditions'],
  desc: 'A chatbot answers. An agent pursues. Learn planning, ReAct, and the bounds that keep autonomy from becoming chaos.',
  color: 'teal',
  lessons: [
    {
      id: 'a5l1',
      title: 'From answering to pursuing',
      subtitle: 'The difference between a chatbot and an agent is a loop with a goal.',
      minutes: 16,
      xp: 60,
      icon: 'loop',
      objectives: ['Distinguish chat from agency', 'Name the autonomy ladder', 'Know when a fixed workflow wins'],
      beats: [
        {
          type: 'concept',
          kicker: 'The line',
          title: 'A chatbot produces a reply. An agent produces a result.',
          html: `<p>Ask a chatbot "what's the weather in Paris and should I pack a jacket?" and it can only talk. An agent can call a weather tool, read the result, decide whether it needs a second source, and then answer.</p>
          <p>The difference is not intelligence. It is a <strong>loop with a goal and a stopping condition</strong>. The agent keeps taking steps until the goal is met or a bound is hit.</p>`,
        },
        {
          type: 'concept',
          kicker: 'The ladder',
          title: 'Autonomy is a dial, not a switch.',
          html: `<ol>
            <li><strong>Single call</strong> — one prompt, one answer.</li>
            <li><strong>Chain</strong> — fixed sequence of calls, each feeding the next.</li>
            <li><strong>Router</strong> — classify the request, send it down a fixed path.</li>
            <li><strong>Tool loop</strong> — model chooses actions until done.</li>
            <li><strong>Planner</strong> — model writes a plan, then executes it.</li>
            <li><strong>Multi-agent</strong> — several agents with roles and handoffs.</li>
          </ol>
          <p>Higher is not better. It is more expensive, slower, and harder to debug. <strong>Pick the lowest rung that solves the task.</strong></p>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>The most-failed interview question in this field:</b> "Should this be an agent at all?" If you can draw a stable flowchart of the task, build the flowchart. Reserve autonomy for genuinely open-ended work.`,
        },
        {
          type: 'quiz',
          q: 'A task always follows the same five steps with no branching. What should you build?',
          options: [
            'A multi-agent swarm.',
            'A fixed workflow — a chain of five calls.',
            'A planner agent with reflection.',
            'A single prompt with all five steps.',
          ],
          answer: 1,
          explain: `Yes. Stable steps mean a workflow: cheaper, faster, testable. Autonomy adds variance you don't need. Save the agent loop for tasks where the path genuinely isn't known in advance.`,
        },
      ],
    },

    {
      id: 'a5l2',
      title: 'ReAct and planning',
      subtitle: 'Reason, act, observe — and decompose big goals into checkable steps.',
      minutes: 24,
      xp: 75,
      icon: 'brain',
      objectives: ['Explain the ReAct loop', 'Decompose a task into steps', 'Use reflection without spiraling'],
      beats: [
        {
          type: 'concept',
          kicker: 'The pattern',
          title: 'ReAct: reason about what to do, do it, look at what happened.',
          html: `<p><strong>Re</strong>ason → <strong>Act</strong> → <strong>Observe</strong>, repeat. The model writes a short thought, picks a tool, sees the result, and updates.</p>
          <p>Modern APIs often hide the "thought" text, but the structure is the same: the model's next action is conditioned on the last observation. That feedback is what makes it adaptive rather than a one-shot guess.</p>`,
        },
        {
          type: 'demo',
          demo: 'react',
          title: 'Step through a ReAct trace',
          desc: 'Watch a question get decomposed into thought → action → observation cycles. Notice where a wrong observation would derail the run.',
        },
        {
          type: 'concept',
          kicker: 'Planning',
          title: 'A plan is a contract with yourself.',
          html: `<p>For multi-step tasks, ask the model to produce an explicit plan first: a short list of steps, each with a success check. Then execute step by step, marking each done or failed.</p>
          <p>Why it helps: plans are inspectable <em>before</em> anything irreversible happens, and a failed step is obvious instead of buried in prose. Keep plans short — 3 to 7 steps. A 20-step plan is usually a sign the task should be split.</p>`,
        },
        {
          type: 'code',
          name: 'plan_execute.py',
          caption: 'Plan first, then execute with a check per step.',
          code: `PLAN_PROMPT = """Break the task into 3-5 steps.
Return JSON: {"steps": [{"goal": "...", "done_when": "..."}]}
Task: {task}"""

def run(task: str) -> str:
    plan = parse_json(llm(PLAN_PROMPT.format(task=task)))
    results = []
    for i, step in enumerate(plan["steps"], 1):
        out = llm(f"Step {i}: {step['goal']}\\nSuccess means: {step['done_when']}")
        results.append({"step": step["goal"], "result": out})
    return synthesize(task, results)`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Reflection has a budget.</b> "Critique your answer and improve it" genuinely helps once. Run it five times and the model starts inventing problems and rewriting good work. Cap reflection at one or two rounds, and only when you have a check to judge improvement.`,
        },
        {
          type: 'quiz',
          q: 'Why is an explicit plan useful even when the agent could "just figure it out"?',
          options: [
            'It uses fewer tokens.',
            'It makes the intended steps inspectable and each step checkable before irreversible actions.',
            'It guarantees the plan is correct.',
            'It removes the need for tools.',
          ],
          answer: 1,
          explain: `Exactly. A plan is a reviewable artifact. You can catch a bad approach before it spends money or deletes data — and you can tell which step failed.`,
        },
        {
          type: 'feynman',
          prompt: 'Describe ReAct in your own words, then explain why reflection should be capped.',
          placeholder: 'ReAct is when the model… and reflection helps once because… but after that…',
        },
      ],
    },

    {
      id: 'a5l3',
      title: 'Workflows beat agents more often than you think',
      subtitle: 'Five patterns that solve most "agent" problems with less variance.',
      minutes: 22,
      xp: 70,
      icon: 'layers',
      objectives: ['Name the five workflow patterns', 'Match a pattern to a problem', 'Justify agent vs workflow'],
      beats: [
        {
          type: 'concept',
          kicker: 'The patterns',
          title: 'Five shapes that cover most production systems.',
          html: `<ul>
            <li><strong>Prompt chaining</strong> — output of one call feeds the next. Great for draft → critique → revise.</li>
            <li><strong>Routing</strong> — classify first, then send to a specialized prompt or model.</li>
            <li><strong>Parallelization</strong> — run independent subtasks at once, then merge.</li>
            <li><strong>Orchestrator–workers</strong> — a planner splits work; workers execute; the planner synthesizes.</li>
            <li><strong>Evaluator–optimizer</strong> — one call generates, another grades, loop until the grade passes.</li>
          </ul>
          <p>All five are <em>workflows</em>: the control flow is code you wrote. That is a feature — it is testable.</p>`,
        },
        {
          type: 'code',
          name: 'routing.py',
          caption: 'Routing: cheap model classifies, specialist handles it.',
          code: `def handle(msg: str) -> str:
    kind = classify(msg)          # "billing" | "technical" | "other"

    if kind == "billing":
        return billing_agent(msg)
    if kind == "technical":
        return tech_agent(msg)
    return general_agent(msg)

# The branch is deterministic code.
# You can test each path, log the choice, and swap models per path.`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Model routing is a cost lever.</b> Use a small, cheap model for classification and extraction; reserve the frontier model for planning and hard reasoning. Most production cost savings come from this, not from prompt tricks.`,
        },
        {
          type: 'concept',
          kicker: 'Choosing',
          title: 'Ask three questions before adding autonomy.',
          html: `<ol>
            <li><strong>Is the path stable?</strong> If yes → workflow.</li>
            <li><strong>Can I name the failure modes?</strong> If not → you're not ready for autonomy.</li>
            <li><strong>What does a wrong action cost?</strong> If high → workflow with approval gates.</li>
          </ol>
          <p>Agents shine when the number of possible paths is large and you genuinely cannot enumerate them. Otherwise you're paying for variance.</p>`,
        },
        {
          type: 'quiz',
          q: 'You need to draft a blog post, critique it, and revise until it passes a rubric. Which pattern fits best?',
          options: [
            'A multi-agent swarm with a debate.',
            'Evaluator–optimizer: generate, grade, revise, stop when the rubric passes.',
            'A single prompt asking for a perfect post.',
            'A planner agent with five tools.',
          ],
          answer: 1,
          explain: `Yes. There's a clear generate/grade loop with a measurable stop condition. That's evaluator–optimizer — deterministic control flow, no swarm required.`,
        },
      ],
    },

    {
      id: 'a5l4',
      title: 'Stop conditions and failure modes',
      subtitle: 'Autonomy without bounds is just an expensive way to loop forever.',
      minutes: 20,
      xp: 70,
      icon: 'shield',
      objectives: ['Set step, cost, and time bounds', 'Detect no-progress loops', 'Design graceful degradation'],
      beats: [
        {
          type: 'concept',
          kicker: 'The bounds',
          title: 'Every agent needs four limits.',
          html: `<ul>
            <li><strong>Steps</strong> — a hard cap on iterations.</li>
            <li><strong>Cost</strong> — a token or dollar ceiling per run.</li>
            <li><strong>Time</strong> — a wall-clock timeout.</li>
            <li><strong>Done predicate</strong> — an explicit test for "finished", not vibes.</li>
          </ul>
          <p>Return a structured failure ("stopped: step limit") instead of pretending success. Silent truncation is how agents lie to you.</p>`,
        },
        {
          type: 'code',
          name: 'bounded.py',
          caption: 'A run object that refuses to run away.',
          code: `class Budget:
    def __init__(self, max_steps=8, max_usd=0.50):
        self.steps = 0
        self.usd = 0.0
        self.max_steps = max_steps
        self.max_usd = max_usd

    def spend(self, usd: float) -> None:
        self.usd += usd
        self.steps += 1
        if self.steps >= self.max_steps:
            raise StopIteration("step limit")
        if self.usd >= self.max_usd:
            raise StopIteration("cost limit")`,
        },
        {
          type: 'concept',
          kicker: 'The silent killer',
          title: 'No-progress detection.',
          html: `<p>The classic first bug: the agent calls the same tool with the same arguments, gets the same result, and tries again. Forever. It looks busy and accomplishes nothing.</p>
          <p>Fix: hash <code>(tool_name, arguments)</code> each step. If you see the same hash twice, break and report. Also watch for "oscillation" — A, B, A, B — which is the same failure wearing a disguise.</p>`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Compounding reliability is brutal math.</b> A 95%-per-step agent is ~77% reliable over 5 steps and ~36% over 20. Long horizons are a math problem. Keep steps few, checks frequent, and failures recoverable.`,
        },
        {
          type: 'demo',
          demo: 'reliability',
          title: 'Watch reliability compound',
          desc: 'Drag the per-step success rate and the step count. This is why "it worked in the demo" and "it works in production" are different claims.',
        },
        {
          type: 'quiz',
          q: 'An agent keeps calling `search("pricing")` and getting the same empty result. What is the correct response?',
          options: [
            'Increase max_steps so it has more chances.',
            'Detect the repeated (tool, args) pair and stop with a clear failure.',
            'Lower the temperature.',
            'Add a second search tool.',
          ],
          answer: 1,
          explain: `Yes. Repeating an identical action cannot change the outcome. Break, report which action stalled, and let a human or a different strategy take over.`,
        },
        {
          type: 'feynman',
          prompt: 'List the four bounds every agent needs, and explain no-progress detection in one sentence.',
          placeholder: 'Every agent needs limits on… and no-progress detection means…',
        },
      ],
    },

    {
      id: 'a5cap',
      title: 'Capstone · Research Agent',
      subtitle: 'Plan, execute, and synthesize — a multi-step agent with a visible trace.',
      minutes: 55,
      xp: 180,
      icon: 'target',
      capstone: true,
      objectives: ['Turn a goal into a plan', 'Execute steps with tool calls', 'Produce a trace and a synthesis'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Build the agent that does your reading.',
          html: `<p>You'll build a small research agent: it takes a question, produces a 3-step plan, "researches" each step with a stub tool, and synthesizes a brief with a trace of what it did.</p>
          <p>The trace matters as much as the answer. Without it, you cannot tell a good run from a lucky one.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Complete the agent so it prints a plan, executes 3 steps, and ends with <code>DONE</code> plus a synthesis. Each step should append to a trace list.`,
          starter: `import nova

TOPIC = "How do vector databases work?"

# A stub "search" tool — in a real agent this would hit the web or your docs.
def search(query: str) -> str:
    return f"[source] notes about {query}: vectors store meaning as coordinates."

def make_plan(topic: str) -> list[str]:
    # Fixed plan is fine for this exercise; a real agent would ask the model.
    return [
        f"define the core idea of {topic}",
        f"find how {topic} is used",
        f"list one tradeoff of {topic}",
    ]

trace = []
plan = make_plan(TOPIC)
print("PLAN:")
for i, step in enumerate(plan, 1):
    print(f"  {i}. {step}")

for i, step in enumerate(plan, 1):
    # TODO: call search(step), append {"step": step, "observation": result} to trace
    # TODO: print the observation
    pass

# TODO: print "DONE" and a one-line synthesis built from the trace
`,
          checks: [
            { label: 'Prints a plan', type: 'stdout_contains', value: 'PLAN:' },
            { label: 'Executes all three steps', type: 'stdout_contains', value: '[source]' },
            { label: 'Finishes with DONE', type: 'stdout_contains', value: 'DONE' },
          ],
          hint: 'Inside the loop: obs = search(step); trace.append({"step": step, "observation": obs}); print("  ->", obs). Then print("DONE"); print("SYNTHESIS:", " ".join(t["observation"] for t in trace))',
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Make it real:</b> replace <code>search</code> with a web search or your own document retriever, and let the model write the plan. Keep the trace, the step cap, and the synthesis step — those are the harness, and the harness is the engineering.`,
        },
        {
          type: 'quiz',
          q: 'Why keep a trace of every step in a research agent?',
          options: [
            'It makes the output longer.',
            'It lets you audit what was attempted and diagnose which step failed.',
            'It reduces token cost.',
            'It is required by the API.',
          ],
          answer: 1,
          explain: `Exactly. The trace is your only evidence of process. Without it, a wrong answer is a mystery; with it, you can see the bad search, the missed step, or the silent error.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain the difference between a plan, a step, an observation, and a synthesis in your agent.',
          placeholder: 'A plan is… each step… the observation is… and synthesis means…',
        },
      ],
    },
  ],
};
