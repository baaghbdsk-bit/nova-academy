// ACT 03 — HANDS. Give NOVA tools: the pivot point of the whole field.
export const act3 = {
  id: 'act-3',
  num: '03',
  title: 'HANDS',
  codename: 'Tools',
  topic: 'Function calling and the agent loop, built by hand with no framework',
  skills: ['Tool schemas', 'Function calling', 'The agent loop'],
  desc: 'The model proposes, your code executes. Build function calling and the agent loop by hand — no framework.',
  color: 'amber',
  lessons: [
    {
      id: 'a3l1',
      title: 'Why models need hands',
      subtitle: 'A model can talk about math. It cannot do math. Tools close the gap.',
      minutes: 16,
      xp: 60,
      icon: 'wrench',
      objectives: ['Name the three things models cannot do alone', 'Define a tool correctly', 'Separate proposing from executing'],
      beats: [
        {
          type: 'concept',
          kicker: 'The gap',
          title: 'A language model is a very well-read person locked in a room.',
          html: `<p>It knows a lot. It cannot check today's price, do reliable arithmetic, read your files, send an email, or query your database. It can only produce text about those things — and it will, confidently.</p>
          <p><strong>Tools</strong> are the hands. You give the model a menu of functions it may ask you to run. It replies with a structured request; <em>your code</em> decides whether and how to execute it.</p>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>The sentence that unlocks this act:</b> the model never executes anything. It emits a request. You validate it, run it, and hand back the result. Every "agent" is this, in a loop.`,
        },
        {
          type: 'concept',
          kicker: 'Anatomy',
          title: 'A tool is four things.',
          html: `<ol>
            <li><strong>name</strong> — a short identifier, <code>get_weather</code></li>
            <li><strong>description</strong> — written <em>for the model</em>, not for humans</li>
            <li><strong>parameters</strong> — a JSON Schema describing the arguments</li>
            <li><strong>implementation</strong> — the actual Python function</li>
          </ol>
          <p>The first three are the contract. The fourth is the work. Getting the description wrong is the #1 reason an agent "ignores" a perfectly good tool.</p>`,
        },
        {
          type: 'code',
          name: 'one_tool.py',
          caption: 'A tool is just a function plus a description the model can read.',
          code: `TOOL = {
    "name": "get_weather",
    "description": "Get current weather for a city. Use when the user asks about weather.",
    "parameters": {
        "type": "object",
        "properties": {
            "city": {"type": "string", "description": "City name, e.g. 'Paris'"}
        },
        "required": ["city"],
    },
}

def get_weather(city: str) -> str:
    # a real implementation would call a weather API
    return f"{city}: 21C, clear"`,
        },
        {
          type: 'quiz',
          q: 'Which part of a tool definition most often causes the model to ignore a working tool?',
          options: [
            'The function body.',
            'The name being too short.',
            'A vague or misleading description.',
            'The return type.',
          ],
          answer: 2,
          explain: `Yes. The model chooses tools by reading names and descriptions. "Does stuff" tells it nothing; "Get current weather for a city; use for weather questions" tells it exactly when to reach for it.`,
        },
      ],
    },

    {
      id: 'a3l2',
      title: 'Describing tools to a model',
      subtitle: 'JSON Schema, argument design, and the art of the tool description.',
      minutes: 20,
      xp: 65,
      icon: 'braces',
      objectives: ['Write a JSON Schema for arguments', 'Design descriptions the model can act on', 'Avoid ambiguous tool surfaces'],
      beats: [
        {
          type: 'concept',
          kicker: 'Schema',
          title: 'Arguments are a JSON Schema, not free text.',
          html: `<p>The model needs to know the <em>shape</em> of the arguments: which keys, which types, which are required. That's JSON Schema — the same vocabulary used across providers.</p>
          <p>Keep it small. Every optional parameter is another way for the model to guess wrong.</p>`,
        },
        {
          type: 'code',
          name: 'schema.py',
          caption: 'Small, explicit, and typed.',
          code: `{
  "type": "object",
  "properties": {
    "query":   {"type": "string",  "description": "Search terms, 2-6 words"},
    "limit":   {"type": "integer", "description": "Max results, 1-10", "default": 3},
    "fresh":   {"type": "boolean", "description": "Only results from the last 24h"}
  },
  "required": ["query"],
  "additionalProperties": false
}`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Write descriptions like onboarding docs for a smart new hire.</b> Say <em>when</em> to use the tool, not just what it does. "Use when the user asks for current prices" beats "gets prices".`,
        },
        {
          type: 'concept',
          kicker: 'Restraint',
          title: 'More tools make the agent worse, not better.',
          html: `<p>Tool-selection accuracy degrades as the menu grows. Ten overlapping tools means the model picks the wrong one and you can't tell whether the failure was the model, the schema, or the flow.</p>
          <p>Start with <strong>one or two</strong> tools. Add another only when a real task forces it. And never expose two tools that do almost the same thing.</p>`,
        },
        {
          type: 'demo',
          demo: 'toolsurface',
          title: 'Feel the selection problem',
          desc: 'Add tools to the menu and watch the model\'s confidence in picking the right one drop. This is why tool-surface restraint is a design skill.',
        },
        {
          type: 'quiz',
          q: 'You have `search_web` and `web_search` exposed as separate tools. What is the likely outcome?',
          options: [
            'The model uses both and gets better results.',
            'The model picks one inconsistently, making failures hard to diagnose.',
            'Nothing — duplicate tools are ignored.',
            'The API rejects the request.',
          ],
          answer: 1,
          explain: `Right. Overlapping tools create ambiguous choices and muddy traces. One tool, one job, one clear description.`,
        },
      ],
    },

    {
      id: 'a3l3',
      title: 'The loop',
      subtitle: 'Model → tool call → result → model. Write it by hand, once.',
      minutes: 28,
      xp: 90,
      icon: 'loop',
      objectives: ['Implement the tool-calling loop', 'Match tool_call ids correctly', 'Add a stop condition'],
      beats: [
        {
          type: 'concept',
          kicker: 'The pivot',
          title: 'This is the lesson the whole course is built around.',
          html: `<p>If you understand this loop, you understand agents. Everything later — RAG, planning, multi-agent — is an elaboration on it.</p>
          <p>The cycle: ask the model. If it returns tool calls, run them, append the results, and ask again. If it returns plain text, you're done. Bound the loop so it can't run forever.</p>`,
        },
        {
          type: 'code',
          name: 'agent_loop.py',
          caption: 'Twenty lines. No framework. This is the real thing.',
          code: `def run_agent(task: str, max_steps: int = 8) -> str:
    messages = [
        {"role": "system", "content": "Use tools when needed. Answer when done."},
        {"role": "user", "content": task},
    ]

    for step in range(max_steps):
        reply = llm(messages, tools=TOOLS)
        messages.append(reply.to_message())

        if not reply.tool_calls:
            return reply.content            # done

        for call in reply.tool_calls:
            fn = FUNCS.get(call.name)
            if fn is None:
                result = f"ERROR: unknown tool {call.name}"
            else:
                try:
                    result = fn(**call.arguments)
                except Exception as e:
                    result = f"ERROR: {e}"
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,     # must match
                "content": str(result),
            })

    return "Stopped: hit step limit"`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>The classic 400:</b> every tool result must reference the matching <code>tool_call_id</code>, and the assistant message that requested it must be appended <em>verbatim</em>. Drop one, reorder them, or paraphrase the assistant message, and the API rejects the request.`,
        },
        {
          type: 'demo',
          demo: 'toolloop',
          title: 'Step through the loop',
          desc: 'Watch a single question travel model → tool → model. Press run, then step through each message.',
        },
        {
          type: 'concept',
          kicker: 'Bounding',
          title: 'A loop without a stop condition is a bill with no ceiling.',
          html: `<p>Three bounds, every time:</p>
          <ul>
            <li><strong>max_steps</strong> — hard cap on iterations</li>
            <li><strong>cost ceiling</strong> — stop when tokens or dollars exceed a budget</li>
            <li><strong>no-progress check</strong> — same tool + same args twice means you're stuck</li>
          </ul>
          <p>Also return tool errors <em>as text to the model</em> instead of crashing. A model that sees "ERROR: unknown tool" can recover; a traceback cannot.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Implement the loop with one tool, <code>add(a, b)</code>. Ask the model "use add on 17 and 25". Execute the tool, append the result with the right role, and print the final answer. Cap at 4 steps.`,
          starter: `import nova

TOOLS = [{
    "name": "add",
    "description": "Add two numbers. Use for arithmetic.",
    "parameters": {
        "type": "object",
        "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
        "required": ["a", "b"],
    },
}]

def add(a, b):
    return a + b

messages = [{"role": "user", "content": "use add on 17 and 25"}]

for step in range(4):
    reply = nova.chat(messages, tools=TOOLS)
    # TODO: append the assistant message (role + content)
    # TODO: if no tool_calls, print reply.content and break
    # TODO: otherwise run the tool and append {"role": "tool", "content": ...}
    pass`,
          checks: [
            { label: 'Prints a final answer', type: 'stdout_contains', value: '42' },
            { label: 'Terminates within the step cap', type: 'runs' },
          ],
          hint: 'messages.append({"role":"assistant","content":reply.content}); if not reply.tool_calls: print(reply.content); break; then for call in reply.tool_calls: out = add(**call.arguments); messages.append({"role":"tool","content":str(out)})',
        },
        {
          type: 'quiz',
          q: 'The model asks for a tool that does not exist. What should your loop do?',
          options: [
            'Crash with a KeyError so you notice.',
            'Silently skip it and continue.',
            'Append a tool message saying "ERROR: unknown tool X" so the model can recover.',
            'Restart the whole conversation.',
          ],
          answer: 2,
          explain: `Yes. Errors are context. Returning them as text lets the model choose another path; crashing loses the run, and skipping silently hides the problem.`,
        },
      ],
    },

    {
      id: 'a3l4',
      title: 'MCP and tool design',
      subtitle: 'The standard that made tools portable — and the permissions question nobody asks early enough.',
      minutes: 22,
      xp: 70,
      icon: 'plug',
      objectives: ['Explain MCP in one sentence', 'Separate read tools from write tools', 'Apply least privilege'],
      beats: [
        {
          type: 'concept',
          kicker: 'The standard',
          title: 'MCP is USB-C for tools.',
          html: `<p>Before MCP, every framework had its own way to describe and expose tools. <strong>Model Context Protocol</strong> standardizes discovery and invocation: you write one server, and any MCP-aware client can use it.</p>
          <p>It does <em>not</em> replace function calling. The model still emits a native tool call; MCP is how your harness finds and reaches the tool behind it.</p>`,
        },
        {
          type: 'code',
          name: 'mcp_mental_model.txt',
          caption: 'Two protocols, two directions. Keep them straight.',
          code: `MCP  (vertical)   agent  ->  tools / data / prompts
A2A  (horizontal)  agent  <->  other agents

MCP primitives:
  tools      functions the model may call
  resources  data the client can read
  prompts    reusable templates

MCP does NOT:
  replace function calling
  make a dangerous tool safe
  verify that the server is trustworthy`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Supply chain risk is real.</b> A third-party MCP server is code you are inviting into your agent. A poisoned or compromised server can return instructions disguised as data. Treat every external tool as untrusted input, and allow-list what you connect.`,
        },
        {
          type: 'concept',
          kicker: 'Design',
          title: 'Split read from write. Put a human in front of irreversible.',
          html: `<p>The most useful safety pattern in agent design is boring: <strong>reading is cheap, writing is expensive.</strong> Let the agent search, read, and summarize freely. Require confirmation before it sends, deletes, pays, or deploys.</p>
          <ul>
            <li>Separate <code>search_docs</code> from <code>delete_doc</code> — never one tool with a mode flag.</li>
            <li>Validate arguments in code before execution, not just in the prompt.</li>
            <li>Make write tools idempotent so a retry can't double-charge.</li>
            <li>Log every tool call with arguments and result.</li>
          </ul>`,
        },
        {
          type: 'quiz',
          q: 'Which tool surface is safest for an agent that summarizes support tickets?',
          options: [
            'One `manage_ticket` tool with an `action` parameter (read/write/delete).',
            'Separate `read_ticket` and `update_ticket` tools, with update behind approval.',
            'Full database access so it can be flexible.',
            'No tools; paste everything into the prompt.',
          ],
          answer: 1,
          explain: `Exactly. Narrow tools with clear permissions. A single "manage" tool with a mode flag is how an agent deletes the wrong thing at 2 a.m.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain MCP vs function calling in one sentence each, then say why "read vs write" matters.',
          placeholder: 'Function calling is… MCP is… and separating read from write matters because…',
        },
      ],
    },

    {
      id: 'a3cap',
      title: 'Capstone · Calculator Agent',
      subtitle: 'A real tool-using agent: it decides when to calculate, runs the tool, and reports back.',
      minutes: 45,
      xp: 160,
      icon: 'target',
      capstone: true,
      objectives: ['Wire multiple tools into a loop', 'Handle unknown tools and errors', 'Prove the model never did the math'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Build the agent that cannot lie about arithmetic.',
          html: `<p>You'll give NOVA two tools — <code>add</code> and <code>multiply</code> — and a loop. The model will request a calculation; your code will run it; the model will report the result. The number will be correct because <em>Python</em> computed it, not the model.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Complete the agent loop with <code>add</code> and <code>multiply</code>. Ask: "use add on 425 and 7". The agent should choose the right tool, run it, and print a final answer containing <b>432</b>. Handle unknown tools with an error string.`,
          starter: `import nova

TOOLS = [
    {"name": "add", "description": "Add two numbers.",
     "parameters": {"type": "object", "properties": {"a": {"type": "number"}, "b": {"type": "number"}}, "required": ["a", "b"]}},
    {"name": "multiply", "description": "Multiply two numbers.",
     "parameters": {"type": "object", "properties": {"a": {"type": "number"}, "b": {"type": "number"}}, "required": ["a", "b"]}},
]

FUNCS = {
    "add": lambda a, b: a + b,
    "multiply": lambda a, b: a * b,
}

messages = [{"role": "user", "content": "use add on 425 and 7"}]

for step in range(6):
    reply = nova.chat(messages, tools=TOOLS)
    messages.append({"role": "assistant", "content": reply.content})

    if not reply.tool_calls:
        print("FINAL:", reply.content)
        break

    for call in reply.tool_calls:
        fn = FUNCS.get(call.name)
        # TODO: if fn is None -> result = "ERROR: unknown tool ..."
        # TODO: else run fn(**call.arguments), catching exceptions
        # TODO: append {"role": "tool", "content": str(result)}
        result = "TODO"
        messages.append({"role": "tool", "content": str(result)})`,
          checks: [
            { label: 'Reaches a final answer', type: 'stdout_contains', value: 'FINAL' },
            { label: 'The answer is 432', type: 'stdout_contains', value: '432' },
          ],
          hint: 'In the tool branch: fn = FUNCS.get(call.name); if fn is None: result = f"ERROR: unknown tool {call.name}" else: result = fn(**call.arguments). Then append {"role":"tool","content":str(result)} and let the loop ask again. The mock returns a final answer once it sees a tool result.',
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>What you just proved:</b> the model produced text, but <em>your code</em> produced the number. That division of labor is the foundation of trustworthy agents. Every later capability — retrieval, planning, multi-agent — keeps this boundary.`,
        },
        {
          type: 'quiz',
          q: 'Why is it safer for the model to call a calculator tool than to "show its work" in prose?',
          options: [
            'Prose uses more tokens.',
            'Arithmetic is deterministic and checkable in code; the model\'s arithmetic is a plausible guess.',
            'Tools are always faster.',
            'Models cannot write numbers.',
          ],
          answer: 1,
          explain: `Yes. Deterministic work belongs in deterministic code. The model's job is to decide <em>what</em> to compute and interpret the result — not to be the calculator.`,
        },
        {
          type: 'feynman',
          prompt: 'Draw the loop from memory in words: what happens between the user question and the final answer?',
          placeholder: 'First the model… if it asks for a tool, I… then I append… and repeat until…',
        },
      ],
    },
  ],
};
