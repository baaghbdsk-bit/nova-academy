// ACT 06 — CREW. Give NOVA colleagues: multi-agent, honestly.
export const act6 = {
  id: 'act-6',
  num: '06',
  title: 'CREW',
  codename: 'Collaboration',
  topic: 'Supervisors, handoffs, and multi-agent patterns that earn their complexity',
  skills: ['Supervisor pattern', 'Subagents', 'When not to split'],
  desc: 'Most "multi-agent systems" are one loop with different prompts. Learn the patterns that earn their complexity — and when to refuse.',
  color: 'indigo',
  lessons: [
    {
      id: 'a6l1',
      title: 'When one agent is not enough',
      subtitle: 'The four legitimate reasons to split an agent — and the one bad reason.',
      minutes: 18,
      xp: 65,
      icon: 'users',
      objectives: ['Name the four reasons to split', 'Recognize fake multi-agent', 'Estimate the coordination cost'],
      beats: [
        {
          type: 'concept',
          kicker: 'The honest framing',
          title: 'Multi-agent is functions calling functions, with an LLM in the middle.',
          html: `<p>There is no separate process, no magic messaging bus. You have a coordinator that calls helper agents. Each helper is a prompt plus a tool set plus a clean context window.</p>
          <p>That means the cost is real: more calls, more latency, more places to fail, and a new failure mode — agents misunderstanding each other.</p>`,
        },
        {
          type: 'concept',
          kicker: 'The four reasons',
          title: 'Split only when it buys you something.',
          html: `<ol>
            <li><strong>Specialization</strong> — different roles need different prompts and tools (researcher vs. editor).</li>
            <li><strong>Parallelism</strong> — independent subtasks can run at once.</li>
            <li><strong>Context isolation</strong> — each helper gets a clean window instead of one giant transcript.</li>
            <li><strong>Separate permissions</strong> — a writer agent should not have delete access.</li>
          </ol>
          <p>The bad reason: "it sounds more advanced." That is how you get four agents arguing in a loop at 2 a.m.</p>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Test before you split:</b> run the task with one agent first, on your eval set. If multi-agent doesn't beat it, delete the multi-agent version. Complexity must pay rent.`,
        },
        {
          type: 'quiz',
          q: 'Which is a legitimate reason to use two agents instead of one?',
          options: [
            'It looks more impressive in a demo.',
            'One role needs write access and the other must never have it.',
            'Two models are always better than one.',
            'It reduces the number of API calls.',
          ],
          answer: 1,
          explain: `Yes — separate permissions is a real architectural reason. Specialization, parallelism, and context isolation are the others. "Impressive" is not.`,
        },
      ],
    },

    {
      id: 'a6l2',
      title: 'Patterns that earn their keep',
      subtitle: 'Supervisor, handoffs, pipeline, and critic — with termination built in.',
      minutes: 24,
      xp: 75,
      icon: 'layers',
      objectives: ['Implement a supervisor pattern', 'Use agents-as-tools', 'Design termination'],
      beats: [
        {
          type: 'concept',
          kicker: 'The patterns',
          title: 'Four shapes cover almost everything.',
          html: `<ul>
            <li><strong>Pipeline</strong> — researcher → writer → editor. Fixed order, easy to test.</li>
            <li><strong>Supervisor</strong> — a coordinator decides which specialist runs next.</li>
            <li><strong>Handoff</strong> — the active agent transfers control to another and stops.</li>
            <li><strong>Critic / debate</strong> — one generates, another critiques, a judge decides.</li>
          </ul>
          <p>Pipelines are workflows; supervisors are agents. Start with a pipeline. Move to a supervisor only when the next step genuinely depends on the result.</p>`,
        },
        {
          type: 'code',
          name: 'supervisor.py',
          caption: 'A supervisor is a loop over specialists, with a budget.',
          code: `def supervisor(task: str, budget=Budget(max_steps=6)) -> str:
    state = {"task": task, "notes": [], "done": False}

    while not state["done"] and budget.ok():
        decision = llm(
            "You are a supervisor. Pick the next worker: "
            "researcher, writer, or finish. Return JSON.",
            context=state,
        )

        if decision["next"] == "finish":
            state["done"] = True
            break

        worker = WORKERS[decision["next"]]
        result = worker.run(state["task"], state["notes"])
        state["notes"].append({"by": decision["next"], "result": result})
        budget.spend(result.usd)

    return writer.finalize(state)`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Pass summaries, not transcripts.</b> If every agent re-reads everything, context explodes and cost follows. The supervisor holds the plan; workers get the task plus the relevant notes, and return a distilled result.`,
        },
        {
          type: 'concept',
          kicker: 'Termination',
          title: 'Who decides the crew is done?',
          html: `<p>Multi-agent systems fail in a new way: nobody owns "stop". Two agents can politely ask each other for more work forever.</p>
          <p>Make termination explicit: a step cap for the whole crew, a per-agent cap, a cost ceiling, and a <strong>single</strong> agent (usually the supervisor) that decides completion. Everything else reports status.</p>`,
        },
        {
          type: 'quiz',
          q: 'Your researcher and writer keep sending work back and forth. What is the most likely missing design element?',
          options: [
            'A better model.',
            'A single owner of termination plus a global step/cost cap.',
            'More agents.',
            'A larger context window.',
          ],
          answer: 1,
          explain: `Exactly. Without one agent owning "done" and a hard budget, a crew can loop politely forever. Termination is a design decision, not an emergent property.`,
        },
      ],
    },

    {
      id: 'a6l3',
      title: 'Frameworks without the fog',
      subtitle: 'What LangGraph, the OpenAI Agents SDK, CrewAI and Pydantic AI actually give you.',
      minutes: 22,
      xp: 70,
      icon: 'grid',
      objectives: ['Match a framework to a need', 'Know what AutoGen\'s status means', 'Read any framework after building the loop'],
      beats: [
        {
          type: 'concept',
          kicker: 'The landscape, briefly',
          title: 'Pick by shape, not by hype.',
          html: `<ul>
            <li><strong>LangGraph</strong> — explicit state graphs, checkpointing, human-in-the-loop. Best when control flow is complex and must survive restarts.</li>
            <li><strong>OpenAI Agents SDK</strong> — small primitives: agents, handoffs, guardrails, sessions, tracing. Lowest concept count.</li>
            <li><strong>CrewAI</strong> — role-based crews plus event-driven flows. Fast to prototype.</li>
            <li><strong>Pydantic AI</strong> — typed, validated agents that feel like FastAPI; strong if the agent is one component in a typed service.</li>
            <li><strong>AutoGen</strong> — archived and unmaintained. Read legacy code; don't start here.</li>
          </ul>`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Learn one deeply, then map the others.</b> The concepts transfer: state, tools, handoffs, checkpoints, tracing. The field names don't. Framework trivia is not the signal — understanding the loop is.`,
        },
        {
          type: 'concept',
          kicker: 'What they hide',
          title: 'Every framework is a wrapper around the loop you already wrote.',
          html: `<p>When you debug a framework, ask: what messages would I have sent? What tool schema? Where is the stop condition? If you can reconstruct that, you can read the source.</p>
          <p>That is why Act 03 came before this one. A framework is a convenience, not a substitute for the mental model.</p>`,
        },
        {
          type: 'concept',
          kicker: 'The failure record',
          title: 'Multi-agent systems fail in predictable ways.',
          html: `<p>Research annotating 1,600+ traces across seven frameworks found 14 recurring failure modes in three buckets:</p>
          <ul>
            <li><strong>System design</strong> — vague roles, missing termination, no verification.</li>
            <li><strong>Inter-agent misalignment</strong> — agents disagree about the task or ignore handoff constraints.</li>
            <li><strong>Task verification</strong> — nobody checks the final output.</li>
          </ul>
          <p>Notice: almost none of these are model problems. They are harness problems — which is exactly what you're learning to fix.</p>`,
        },
        {
          type: 'quiz',
          q: 'You need an agent workflow that survives a server restart mid-run. Which capability matters most?',
          options: [
            'A larger model.',
            'Durable checkpointing of state between steps.',
            'More agents.',
            'A prettier prompt.',
          ],
          answer: 1,
          explain: `Yes. Durable execution — checkpoints that let a run resume — is the differentiator for long-running work. LangGraph, Pydantic AI, and dedicated engines like Temporal all provide it.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain why "learn the loop by hand first" makes frameworks easier, not harder.',
          placeholder: 'A framework is really just… so once I know the loop, I can…',
        },
      ],
    },

    {
      id: 'a6cap',
      title: 'Capstone · Agent Crew',
      subtitle: 'Three roles, one brief, a visible trace — and a hard stop.',
      minutes: 55,
      xp: 180,
      icon: 'target',
      capstone: true,
      objectives: ['Build a supervisor with specialists', 'Share state without duplicating transcripts', 'Prove termination'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Assemble a crew that actually finishes.',
          html: `<p>You'll build three roles — <strong>Researcher</strong>, <strong>Writer</strong>, <strong>Critic</strong> — coordinated by a supervisor with a step budget. Each role gets the task and a short summary, not the full transcript.</p>
          <p>The output is a brief plus a trace. If the crew can't finish within the budget, it must say so honestly.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Complete the crew. The supervisor should run researcher → writer → critic, pass a shared <code>notes</code> list, stop after at most 4 steps, and print <code>CREW DONE</code> with the final brief and a trace line per role.`,
          starter: `import nova

def researcher(task, notes):
    out = nova.complete(f"research {task}")
    return {"role": "researcher", "output": out}

def writer(task, notes):
    out = nova.complete(f"write a brief about {task}")
    return {"role": "writer", "output": out}

def critic(task, notes):
    out = nova.complete(f"critique the brief about {task}")
    return {"role": "critic", "output": out}

WORKERS = [("researcher", researcher), ("writer", writer), ("critic", critic)]

def run_crew(task: str, max_steps: int = 4) -> str:
    notes = []
    trace = []
    # TODO: loop over WORKERS, respecting max_steps
    # TODO: call each worker with (task, notes), append result to notes and trace
    # TODO: after the loop, print "CREW DONE" and the trace
    return "TODO"

print(run_crew("vector databases"))`,
          checks: [
            { label: 'Runs all three roles', type: 'stdout_contains', value: 'researcher' },
            { label: 'Prints CREW DONE', type: 'stdout_contains', value: 'CREW DONE' },
            { label: 'Includes a critic step', type: 'stdout_contains', value: 'critic' },
          ],
          hint: 'for name, fn in WORKERS[:max_steps]: result = fn(task, notes); notes.append(result); trace.append(f"{name} ok"). Then print("CREW DONE"); for t in trace: print("-", t); return notes[-1]["output"]',
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Make it real:</b> replace the fixed worker order with a supervisor call that returns <code>{"next": "researcher" | "writer" | "critic" | "finish"}</code>. Add a cost budget and a "same worker twice with no new notes" check. Now you have the production shape.`,
        },
        {
          type: 'quiz',
          q: 'Why pass a short notes list instead of the full conversation to each worker?',
          options: [
            'It is required by the API.',
            'It keeps context focused and prevents cost and confusion from compounding.',
            'It makes the output longer.',
            'It removes the need for a supervisor.',
          ],
          answer: 1,
          explain: `Yes. Each worker gets what it needs, not everything that happened. Distilled handoffs are how multi-agent stays affordable and debuggable.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain your crew\'s termination story: who decides it is done, and what happens if it never is?',
          placeholder: 'The supervisor decides done by… and if the budget runs out…',
        },
      ],
    },
  ],
};
