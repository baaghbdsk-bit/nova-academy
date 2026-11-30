// ACT 01 — IGNITION. Give NOVA a runtime: the Python you actually need.
export const act1 = {
  id: 'act-1',
  num: '01',
  title: 'IGNITION',
  codename: 'Runtime',
  topic: 'The 20% of Python that agent code actually uses, then your first real model call',
  skills: ['Python essentials', 'First model call', 'Secrets & errors'],
  desc: 'Break the tutorial trap. Learn the 20% of Python that agent code actually uses — and make your first model call.',
  color: 'teal',
  lessons: [
    {
      id: 'a1l1',
      title: 'Why you got stuck',
      subtitle: 'The real reason Python basics stop feeling like progress — and the map out.',
      minutes: 12,
      xp: 50,
      icon: 'spark',
      objectives: ['Name the actual thing that stalls beginners', 'See an agent as a loop, not magic', 'Understand how this course is structured'],
      beats: [
        {
          type: 'concept',
          kicker: 'The diagnosis',
          title: 'You are not bad at this.',
          html: `<p class="beat__big">Almost everyone stalls in the same place: after the basics, tutorials stop giving you <strong>one obvious next step</strong>.</p>
          <p>You can write a loop. You can define a function. Then someone says "now build an AI agent" and the gap between those two sentences looks like a cliff. It isn't a cliff — it's a <em>missing sequence</em>.</p>
          <p>The people who appear to "get it" usually didn't learn faster. They stumbled into a project that forced the next concept at the right moment. That is the entire trick, and we're going to engineer it on purpose.</p>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>The reframe:</b> an AI agent is not a new kind of program. It is a <b>while-loop</b> around an API call, plus some tools and a stopping condition. That's it. Everything impressive you've seen is that loop wearing a costume.`,
        },
        {
          type: 'concept',
          kicker: 'The mental model',
          title: 'Agent = Model + Harness',
          html: `<p>The model is the brain you rent. The <strong>harness</strong> is everything you build around it: the prompt, the tools, the memory, the loop, the guardrails, the logs.</p>
          <p>Here is the thing almost nobody tells beginners: <strong>most agent failures are harness failures, not model failures.</strong> Wrong context, a badly-described tool, a missing stop condition. The model did exactly what you asked — your harness asked for the wrong thing.</p>
          <p>So this course is really a course in harness engineering. Each act upgrades one part of NOVA's harness. By the end you'll have assembled a working agent piece by piece — and you'll understand every wire because you ran it.</p>`,
        },
        {
          type: 'code',
          name: 'the_whole_idea.py',
          caption: 'This is the loop you will build by hand in Act 05. Don\'t worry if it looks unfamiliar — every line gets its own lesson.',
          code: `messages = [{"role": "user", "content": "What is 17% of 4,312?"}]

for step in range(8):                      # 1. a bounded loop
    reply = llm(messages, tools=TOOLS)     # 2. ask the model
    messages.append(reply)                 # 3. remember what it said
    if not reply.tool_calls:               # 4. done? stop.
        print(reply.content)
        break
    for call in reply.tool_calls:          # 5. otherwise: run a tool
        result = run_tool(call)
        messages.append(result)            # 6. feed the result back`,
        },
        {
          type: 'concept',
          kicker: 'How this works',
          title: 'Foundations, then eight acts. One agent.',
          html: `<p>NOVA starts as a bare runtime and gains a capability in every act:</p>
          <ul>
            <li><strong>00 · Foundations</strong> — plain-English basics: models, tokens, prompts, APIs, and Python data</li>
            <li><strong>01 · Ignition</strong> — a runtime (the Python that matters)</li>
            <li><strong>02 · Voice</strong> — language (LLMs, prompts, structured output)</li>
            <li><strong>03 · Hands</strong> — tools (function calling, the loop, MCP)</li>
            <li><strong>04 · Memory</strong> — context (embeddings, RAG, compaction)</li>
            <li><strong>05 · Mind</strong> — agency (planning, ReAct, stop conditions)</li>
            <li><strong>06 · Crew</strong> — collaboration (multi-agent, when not to)</li>
            <li><strong>07 · Trust</strong> — evals, safety, observability</li>
            <li><strong>08 · Launch</strong> — ship it for real</li>
          </ul>
          <p>Every lesson ends with a small proof you can run. No passive videos. If you can't run it, you haven't learned it yet — and that's fine, that's what the Lab is for.</p>`,
        },
        {
          type: 'quiz',
          q: 'A friend says: "I installed an agent framework and ran the demo, but I have no idea why it works." What is the most likely missing piece?',
          options: [
            'They need a more powerful model.',
            'They skipped building the loop by hand, so the framework is a black box.',
            'They need to learn more Python syntax first.',
            'They should switch to a different framework.',
          ],
          answer: 1,
          explain: `Exactly. Frameworks hide the loop — which is the one thing you're trying to understand. Build it once by hand (Act 05) and every framework becomes readable. A better model can't fix a harness you don't understand.`,
        },
        {
          type: 'feynman',
          prompt: 'In your own words: what is an AI agent, and why do most failures come from the harness rather than the model?',
          placeholder: 'An agent is basically… and the harness is… so when it fails, I should look at…',
        },
      ],
    },

    {
      id: 'a1l2',
      title: 'The Python that actually matters',
      subtitle: 'Dicts, JSON, functions, type hints, and errors — the 20% agent code is made of.',
      minutes: 22,
      xp: 70,
      icon: 'code',
      objectives: ['Manipulate nested dicts and JSON safely', 'Write typed functions that fail loudly', 'Handle errors instead of hiding them'],
      beats: [
        {
          type: 'concept',
          kicker: 'The honest truth',
          title: 'You already know enough Python. You just need different parts of it.',
          html: `<p>Agent code is not algorithm-heavy. It is <strong>data plumbing</strong>: take a dict, turn it into JSON, send it, get JSON back, pull out a field, pass it to a function. That's the job.</p>
          <p>So we're going to skip inheritance, decorators, and Big-O. Here's the shortlist that pays rent:</p>
          <ul>
            <li><strong>dicts & lists</strong> — every message, tool call, and config is one</li>
            <li><strong>JSON</strong> — the wire format between your code and the model</li>
            <li><strong>functions with type hints</strong> — they double as tool schemas later</li>
            <li><strong>exceptions</strong> — APIs fail constantly; silence is the enemy</li>
          </ul>`,
        },
        {
          type: 'code',
          name: 'nested.py',
          caption: 'The shape of every API response you will ever parse.',
          code: `response = {
    "choices": [
        {"message": {"role": "assistant", "content": "Paris"}}
    ],
    "usage": {"input_tokens": 12, "output_tokens": 1},
}

# Brittle: explodes if any key is missing
text = response["choices"][0]["message"]["content"]

# Defensive: .get() returns a default instead of crashing
usage = response.get("usage", {})
tokens = usage.get("output_tokens", 0)

print(text)    # Paris
print(tokens)  # 1`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>The #1 beginner crash:</b> <code>KeyError</code> from assuming a field exists. Models omit fields. APIs change. Use <code>.get()</code> for anything you didn't construct yourself, and validate at the boundary.`,
        },
        {
          type: 'concept',
          kicker: 'Functions as contracts',
          title: 'A type hint is documentation the machine can check.',
          html: `<p>You don't need type theory. You need this:</p>
          <ul>
            <li><code>def f(messages: list[dict]) -&gt; str:</code> — "give me a list of dicts, get a string"</li>
            <li><code>x: str | None = None</code> — "maybe a string, maybe nothing"</li>
          </ul>
          <p>Why bother? Two concrete payoffs. First, your editor stops guessing and starts completing. Second — and this is the big one — <strong>type hints are how you describe tools to a model.</strong> In Act 03 you'll turn a typed function into a JSON schema almost mechanically.</p>`,
        },
        {
          type: 'code',
          name: 'errors.py',
          caption: 'Fail loudly, retry only what is retryable.',
          code: `import json

def parse_reply(raw: str) -> dict:
    """Turn model text into a dict, or raise a clear error."""
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"Model did not return JSON: {raw[:80]!r}") from e

# Bad: swallows the problem, returns None, crashes 40 lines later
def parse_bad(raw):
    try:
        return json.loads(raw)
    except Exception:
        return None

# Good: the failure happens where the cause is obvious
try:
    data = parse_reply("not json at all")
except ValueError as e:
    print("caught:", e)`,
        },
        {
          type: 'challenge',
          prompt: `Write <code>safe_get(data, path, default)</code> that walks a nested dict using a dotted path. <code>safe_get(resp, "choices.0.message.content", "?")</code> should return the text, and return <code>"?"</code> if any step is missing.`,
          starter: `def safe_get(data, path, default=None):
    """Walk a dotted path like 'a.b.0.c' through dicts and lists."""
    # TODO: split the path on ".", walk step by step,
    # convert numeric keys to ints for lists, and return default on failure.
    pass


resp = {"choices": [{"message": {"content": "Paris"}}]}
print(safe_get(resp, "choices.0.message.content", "?"))  # Paris
print(safe_get(resp, "choices.1.message.content", "?"))  # ?`,
          checks: [
            { label: 'First call prints Paris', type: 'stdout_contains', value: 'Paris' },
            { label: 'Missing path falls back to "?"', type: 'stdout_contains', value: '?' },
          ],
          hint: 'Loop over path.split("."). At each step, if the current value is a list, convert the key to int; then try indexing, and return default on any exception.',
        },
        {
          type: 'quiz',
          q: 'Why is `except Exception: return None` dangerous in agent code?',
          options: [
            'It is slower than catching a specific exception.',
            'It hides the real failure until much later, where it is far harder to debug.',
            'Python does not allow catching Exception.',
            'It only works on Windows.',
          ],
          answer: 1,
          explain: `Right. A silent <code>None</code> flows onward and explodes somewhere unrelated. In agent code — where failures are frequent and partial — you want the error to surface next to its cause. Catch specific exceptions, and let the rest crash loudly.`,
        },
      ],
    },

    {
      id: 'a1l3',
      title: 'Your first model call',
      subtitle: 'HTTP, API keys, status codes, retries, and what a token actually costs.',
      minutes: 24,
      xp: 80,
      icon: 'key',
      objectives: ['Read an HTTP request/response without fear', 'Handle 401/429/5xx correctly', 'Know what you pay for'],
      beats: [
        {
          type: 'concept',
          kicker: 'Demystify it',
          title: 'An LLM call is just an HTTP POST.',
          html: `<p>Under every SDK, every framework, every "AI app" is the same thing: you send JSON to a URL with a secret header, and you get JSON back.</p>
          <p>Once you internalize that, the magic evaporates — and so does the fear. When an SDK misbehaves, you can always drop down and look at the actual request.</p>`,
        },
        {
          type: 'code',
          name: 'raw_http.py',
          caption: 'The real shape of it. Every SDK is a wrapper around this.',
          code: `import os, json, urllib.request

body = json.dumps({
    "model": "gpt-4.1-mini",
    "messages": [{"role": "user", "content": "Say hi in 5 words."}],
}).encode()

req = urllib.request.Request(
    "https://api.openai.com/v1/chat/completions",
    data=body,
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}",
    },
)

with urllib.request.urlopen(req, timeout=30) as r:
    data = json.load(r)
    print(data["choices"][0]["message"]["content"])`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Offline mode:</b> this course ships a fake model called <code>nova</code> so every exercise runs without a key or a bill. In the Lab, <code>import nova</code> and call <code>nova.complete("…")</code>. When you're ready, swap in the real SDK — the shape is identical.`,
        },
        {
          type: 'concept',
          kicker: 'Failure is normal',
          title: 'The four status codes you will actually meet.',
          html: `<ul>
            <li><strong>401 Unauthorized</strong> — key missing, wrong, or not loaded. Never retry.</li>
            <li><strong>400 Bad Request</strong> — your JSON is wrong (bad role, missing field). Never retry.</li>
            <li><strong>429 Too Many Requests</strong> — you're going too fast. Retry with <em>exponential backoff + jitter</em>.</li>
            <li><strong>5xx Server Error</strong> — their side broke. Retry with backoff.</li>
          </ul>
          <p>Rule of thumb: <strong>retry 429 and 5xx, never 4xx.</strong> A 401 will fail identically forever; retrying it just wastes time and makes logs unreadable.</p>`,
        },
        {
          type: 'code',
          name: 'retry.py',
          caption: 'Backoff with jitter — the pattern you will reuse forever.',
          code: `import random, time

def with_retry(fn, attempts=5):
    for i in range(attempts):
        try:
            return fn()
        except RateLimitError:          # 429
            pass
        except ServerError:             # 5xx
            pass
        except AuthError:               # 401
            raise                       # never retry this
        delay = (2 ** i) + random.uniform(0, 0.5)
        time.sleep(delay)
    raise RuntimeError("gave up after retries")`,
        },
        {
          type: 'concept',
          kicker: 'The bill',
          title: 'Tokens are the unit. Context is the cost.',
          html: `<p>Models read and write <strong>tokens</strong> (~4 characters of English each). You pay for input tokens + output tokens. Two consequences that surprise everyone:</p>
          <ul>
            <li>Every turn, you resend the <em>whole</em> conversation. Turn 10 costs far more than turn 1.</li>
            <li>A long document in the prompt is charged on <em>every</em> call, not once.</li>
          </ul>
          <p>This is why "context engineering" (Act 04) is a real skill and not a buzzword. Context is a budget, not free space.</p>`,
        },
        {
          type: 'demo',
          demo: 'tokenizer',
          title: 'Feel the token count',
          desc: 'Type anything. This is a rough approximation of how a tokenizer splits text — notice how code and punctuation get expensive.',
        },
        {
          type: 'challenge',
          prompt: `Parse a fake API response and compute cost. Given the response below, print the reply text, then the total tokens, then the cost in dollars at <code>$0.15 / 1M input</code> and <code>$0.60 / 1M output</code>.`,
          starter: `resp = {
    "choices": [{"message": {"role": "assistant", "content": "Hello there!"}}],
    "usage": {"input_tokens": 1200, "output_tokens": 40},
}

# 1. print the assistant text
# 2. print total tokens
# 3. print cost rounded to 6 decimals, like: cost=0.000204

text = resp["choices"][0]["message"]["content"]
print(text)

inp = resp["usage"]["input_tokens"]
out = resp["usage"]["output_tokens"]
print("tokens:", inp + out)

# TODO: compute cost = inp/1e6*0.15 + out/1e6*0.60
`,
          checks: [
            { label: 'Prints the reply', type: 'stdout_contains', value: 'Hello there!' },
            { label: 'Prints total tokens 1240', type: 'stdout_contains', value: '1240' },
            { label: 'Prints the cost', type: 'stdout_contains', value: '0.000204' },
          ],
          hint: 'cost = inp / 1_000_000 * 0.15 + out / 1_000_000 * 0.60, then print(f"cost={cost:.6f}")',
        },
        {
          type: 'quiz',
          q: 'Your agent works, then starts throwing 429s in a loop. What is the correct first fix?',
          options: [
            'Retry immediately in a tight loop until it works.',
            'Add exponential backoff with jitter, and cap concurrency.',
            'Switch to a cheaper model.',
            'Delete the error handling so it fails faster.',
          ],
          answer: 1,
          explain: `Yes. 429 means "slow down", not "try harder". Backoff spreads retries out; jitter stops all your requests retrying in lockstep. Capping concurrency (Act 05) prevents the burst in the first place.`,
        },
      ],
    },

    {
      id: 'a1l4',
      title: 'Set up like a professional',
      subtitle: 'Environments, secrets, and git — the 30 minutes that saves you 30 hours.',
      minutes: 18,
      xp: 60,
      icon: 'terminal',
      objectives: ['Create an isolated project with uv', 'Keep API keys out of code and git', 'Know the five commands you actually need'],
      beats: [
        {
          type: 'concept',
          kicker: 'Boring but decisive',
          title: '"Module not found" is not a Python problem. It is an environment problem.',
          html: `<p>Most beginner pain isn't logic — it's that code is running against the wrong Python, or a package was installed globally, or the key wasn't loaded. Ten minutes of setup discipline removes an entire category of misery.</p>
          <p>Use <strong>one project, one environment</strong>. Modern tooling makes this almost free.</p>`,
        },
        {
          type: 'code',
          name: 'setup.sh',
          caption: 'The whole ritual. Copy it once, reuse it forever.',
          code: `# 1. create an isolated project
uv init agent-lab
cd agent-lab

# 2. add the packages you need
uv add openai python-dotenv

# 3. run inside the environment (no "activate" dance)
uv run python -c "import openai; print(openai.__version__)"`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Never commit a key.</b> Put it in <code>.env</code>, and put <code>.env</code> in <code>.gitignore</code> <em>before</em> your first commit. Bots scan public repos for keys within seconds. If a key ever touches a commit, rotate it — deleting the file is not enough, it lives in history.`,
        },
        {
          type: 'code',
          name: '.env + config.py',
          caption: 'Load secrets once, at the edge. Crash loudly if they are missing.',
          code: `# .env  (never committed)
OPENAI_API_KEY=sk-...

# .gitignore
.env
.venv/
__pycache__/

# config.py
import os
from dotenv import load_dotenv

load_dotenv()

# os.environ[...] crashes immediately if missing.
# os.getenv(...) returns None and fails 40 lines later.
API_KEY = os.environ["OPENAI_API_KEY"]`,
        },
        {
          type: 'concept',
          kicker: 'Git, survival subset',
          title: 'Five commands. That is genuinely enough.',
          html: `<ul>
            <li><code>git init</code> — start tracking</li>
            <li><code>git add -A</code> — stage everything</li>
            <li><code>git commit -m "…"</code> — save a checkpoint</li>
            <li><code>git status</code> / <code>git diff</code> — see what changed</li>
            <li><code>git log --oneline</code> — see your history</li>
          </ul>
          <p>Commit after every working step. Prompts are code: when you change one, commit it, so you can diff behavior later. "It worked yesterday" becomes a question you can actually answer.</p>`,
        },
        {
          type: 'quiz',
          q: 'You run your script and get `ModuleNotFoundError: No module named "openai"`, even though you installed it. Most likely cause?',
          options: [
            'The package is broken.',
            'You installed it into a different Python environment than the one running the script.',
            'You need to restart your computer.',
            'openai cannot be imported on Windows.',
          ],
          answer: 1,
          explain: `Almost always the environment. Run inside the project with <code>uv run python script.py</code> (or activate the venv) so the interpreter and the packages match. Check with <code>python -c "import sys; print(sys.executable)"</code>.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain to a friend why "one project, one environment, keys in .env" matters. What specifically goes wrong if you skip it?',
          placeholder: 'If I install things globally, then… and if I put my key in code, then…',
        },
      ],
    },

    {
      id: 'a1cap',
      title: 'Capstone · Hello, Model',
      subtitle: 'Build a tiny CLI that talks to a model, counts tokens, and fails gracefully.',
      minutes: 40,
      xp: 140,
      icon: 'target',
      capstone: true,
      objectives: ['Wire input → model → output end to end', 'Handle a missing key without crashing', 'Print token usage'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Time to make it real.',
          html: `<p>You're going to write the smallest honest AI program: take a question, send it to a model, print the answer and the token usage. Then make it survive a missing key.</p>
          <p>We'll use the offline <code>nova</code> model so it runs right here. The real SDK has the same shape: messages in, a reply plus usage out.</p>`,
        },
        {
          type: 'code',
          name: 'hello_model.py',
          caption: 'The shape you will use for the rest of your career.',
          code: `import nova

messages = [{"role": "user", "content": "Explain tokens in one sentence."}]

reply = nova.chat(messages)

print("NOVA:", reply.content)
print("tokens:", reply.usage["input_tokens"], "+", reply.usage["output_tokens"])`,
        },
        {
          type: 'challenge',
          prompt: `Build <code>ask(question)</code> that: (1) builds a messages list with a system prompt, (2) calls <code>nova.chat</code>, (3) prints the reply, (4) prints the total tokens as <code>tokens=N</code>. Then call it with a question.`,
          starter: `import nova

SYSTEM = "You are NOVA, a concise tutor. Answer in one sentence."

def ask(question: str) -> None:
    messages = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": question},
    ]
    reply = nova.chat(messages)
    # TODO: print the reply content
    # TODO: print total tokens as: tokens=<input+output>
    pass

ask("What is an AI agent?")`,
          checks: [
            { label: 'Prints NOVA-style output', type: 'stdout_contains', value: '[offline-nova]' },
            { label: 'Prints token usage', type: 'regex', value: 'tokens=\\d+' },
          ],
          hint: 'print("NOVA:", reply.content) then print(f"tokens={reply.usage[\'input_tokens\'] + reply.usage[\'output_tokens\']}")',
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Now make it real:</b> replace <code>nova.chat(messages)</code> with your provider's SDK call. Everything around it — the messages list, the printing, the token math — stays identical. That is the point: the harness outlives the model.`,
        },
        {
          type: 'quiz',
          q: 'Why does the capstone include a system prompt separate from the user question?',
          options: [
            'It is required by HTTP.',
            'The system message sets stable behavior; the user message carries the changing task.',
            'It makes the response cheaper.',
            'It is only for decoration.',
          ],
          answer: 1,
          explain: `Yes. System = durable role and rules. User = this specific request. Keeping them separate makes behavior easier to reason about, test, and change without rewriting every request.`,
        },
        {
          type: 'feynman',
          prompt: 'You just called a model. Describe the full round trip in your own words — from your string to the printed answer.',
          placeholder: 'My string becomes… it is sent as… the model returns… and I print…',
        },
      ],
    },
  ],
};
