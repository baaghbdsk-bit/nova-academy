// ACT 00 — FOUNDATIONS. Start from zero: no assumed AI knowledge.
export const act0 = {
  id: 'act-0',
  num: '00',
  title: 'FOUNDATIONS',
  codename: 'Start here',
  topic: 'What a model is, how tokens work, and the Python + HTTP + FastAPI you need first',
  skills: ['LLM mental model', 'Tokens & cost', 'Python, HTTP & FastAPI'],
  desc: 'Plain-English basics before anything else: what a model is, tokens, prompts, APIs, messages, and the Python data shapes agent code is made of.',
  color: 'teal',
  lessons: [
    {
      id: 'a0l1',
      title: 'What an AI model really is',
      subtitle: 'Autocomplete on a heroic scale — and the three things it is not.',
      minutes: 18,
      xp: 60,
      icon: 'brain',
      objectives: ['Describe a model without jargon', 'Name three things a model cannot do', 'Explain what a token is'],
      beats: [
        {
          type: 'concept',
          kicker: 'Plain English',
          title: 'It is autocomplete that learned from a lot of text.',
          html: `<p>Think of the autocomplete on your phone. You type <em>"the capital of France is"</em> and it suggests <em>"Paris"</em>. It suggests that because it has seen that phrase many times before.</p>
          <p>A large language model (LLM) is that idea taken to an enormous scale. It was trained on a huge amount of text and learned which words tend to follow which other words. When you give it some text, it answers one question over and over: <strong>"Given everything so far, what is the most likely next piece?"</strong></p>
          <p>Then it adds that piece to the text and asks again. And again. That repeated guessing is what you see as a flowing answer.</p>
          <ul>
            <li><strong>Model</strong> = the trained pattern-guesser.</li>
            <li><strong>Prompt</strong> = the text you give it to start from.</li>
            <li><strong>Output</strong> = the text it produces by guessing repeatedly.</li>
          </ul>`,
        },
        {
          type: 'concept',
          kicker: 'Reality check',
          title: 'Three things it is not.',
          html: `<p><strong>1. It is not a person.</strong> It does not have beliefs, feelings, or understanding. It has learned statistical patterns in language and is extremely good at using them.</p>
          <p><strong>2. It is not a search engine.</strong> Unless you explicitly give it a tool or paste in retrieved text, it cannot look anything up. If it states a fact, that fact came from patterns in its training — not from a live check.</p>
          <p><strong>3. It is not a database.</strong> You cannot ask it to "recall exactly what I said last Tuesday" unless that text is in the prompt you send right now. The API keeps no conversation for you.</p>`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>New word: hallucination.</b> When a model produces something plausible but false — a fake citation, an invented API method, a confident wrong number. It is not lying on purpose; it is completing a pattern. The fix is never "ask it to be honest". The fix is to <b>ground</b> it in real text (tools, retrieval) and <b>verify</b> the output in code.`,
        },
        {
          type: 'concept',
          kicker: 'The atoms',
          title: 'Tokens: the pieces the model actually reads.',
          html: `<p>A model does not read letters. It reads <strong>tokens</strong> — small chunks of text. A token might be a whole word (<code>cat</code>), part of a word (<code>un</code> + <code>happy</code>), a punctuation mark, or a space.</p>
          <p>A rough rule of thumb for English: <strong>1 token ≈ 4 characters</strong>, or about ¾ of a word. Code and punctuation are more expensive because symbols often become their own tokens.</p>
          <p>Why you care: models have a <strong>context window</strong> (a maximum number of tokens they can see at once) and you are billed per token. Tokens are the unit of both memory and money in this field.</p>`,
        },
        {
          type: 'code',
          name: 'rough_tokens.py',
          caption: 'A deliberately rough token counter. Real tokenizers use sub-word rules; the point is to see that text becomes pieces.',
          code: `import re

text = "An agent is a loop around a model, plus tools."
pieces = re.findall(r"\\w+|[^\\w\\s]", text)
print("pieces:", len(pieces))
print(pieces[:12])

# Rough estimate used in quick calculations: 1 token ~ 4 characters
estimate = max(1, round(len(text) / 4))
print("rough token estimate:", estimate)`,
        },
        {
          type: 'quiz',
          q: 'Which sentence is the most accurate description of a language model?',
          options: [
            'It searches the internet and summarizes what it finds.',
            'It predicts likely next tokens from patterns in text it was trained on.',
            'It stores your conversations and remembers them forever.',
            'It is a rule-based program written by hand.',
          ],
          answer: 1,
          explain: `Yes. Generation is repeated next-token prediction. Search, memory, and rules all have to be added around the model — that surrounding code is the <em>harness</em> you will build in this course.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain to a 10-year-old what a language model does, and why it sometimes says something that is not true.',
          placeholder: 'It is like a super-autocomplete that… It sometimes makes things up because…',
        },
      ],
    },

    {
      id: 'a0l2',
      title: 'Tokens, context, and cost',
      subtitle: 'Why length is the hidden variable in every AI app.',
      minutes: 20,
      xp: 70,
      icon: 'vector',
      objectives: ['Estimate tokens and cost', 'Explain the context window', 'See why long prompts get expensive'],
      beats: [
        {
          type: 'concept',
          kicker: 'The mental picture',
          title: 'Context is the model’s desk space.',
          html: `<p>Imagine the model has a desk of fixed size. Everything you want it to use — your instructions, the chat history, the documents, the tool results — must fit on that desk. That space is the <strong>context window</strong>, measured in tokens.</p>
          <p>If a window is 8,000 tokens, that is roughly 6,000 words. Put more text in and the oldest content falls off (or the API errors). This is why "stuff everything into the prompt" eventually breaks.</p>
          <p><strong>Context engineering</strong> is the skill of deciding what earns a place on that desk.</p>`,
        },
        {
          type: 'demo',
          demo: 'tokenizer',
          title: 'See the pieces',
          desc: 'Type a sentence. Each chip is a token. Notice how punctuation and code-like text create more pieces.',
        },
        {
          type: 'concept',
          kicker: 'The bill',
          title: 'You pay for input tokens and output tokens.',
          html: `<p>Providers charge separately for tokens you <strong>send</strong> (input) and tokens the model <strong>returns</strong> (output). Output is usually more expensive.</p>
          <p>In a chat, you resend the whole conversation on every turn. So turn 1 sends a little; turn 10 sends nine previous turns again. Cumulative cost grows roughly quadratically — long chats get expensive fast.</p>
          <p>Later you will learn the fixes: trim history, summarize old turns (compaction), and cache repeated prefixes. For now, just internalise <strong>length is a cost</strong>.</p>`,
        },
        {
          type: 'code',
          name: 'cost_math.py',
          caption: 'The same arithmetic you will use for real providers, with an estimated token count.',
          code: `def rough_tokens(text: str) -> int:
    return max(1, round(len(text) / 4))

question = "Summarize this document in three bullet points."
doc = "The quick brown fox jumps over the lazy dog. " * 40
prompt = question + "\\n" + doc

input_tokens = rough_tokens(prompt)
output_tokens = 90
input_rate = 0.15 / 1_000_000   # dollars per input token
output_rate = 0.60 / 1_000_000  # dollars per output token

cost = input_tokens * input_rate + output_tokens * output_rate
print("input tokens:", input_tokens)
print("output tokens:", output_tokens)
print(f"cost=\${cost:.6f}")`,
        },
        {
          type: 'quiz',
          q: 'A chat has 30 turns. Why is the 30th turn much more expensive than the 1st?',
          options: [
            'The model gets tired and needs more compute.',
            'Every turn resends the entire growing history as input.',
            'Output tokens double each turn automatically.',
            'The API key expires and has to be re-bought.',
          ],
          answer: 1,
          explain: `Exactly. You keep resending the same history. That is why trimming, summarizing, and caching matter more than tiny prompt wording changes.`,
        },
      ],
    },

    {
      id: 'a0l3',
      title: 'The API round trip',
      subtitle: 'What actually happens when your code "calls a model".',
      minutes: 22,
      xp: 70,
      icon: 'server',
      objectives: ['Describe an API as request/response', 'Explain what an API key is', 'Understand why calls are stateless'],
      beats: [
        {
          type: 'concept',
          kicker: 'The protocol',
          title: 'An API is a waiter between your code and the model.',
          html: `<p><strong>API</strong> stands for Application Programming Interface. In practice it is a defined way for one program to talk to another over the internet.</p>
          <p>The pattern is always the same:</p>
          <ol>
            <li><strong>You build a request</strong> — a structured message saying what you want (your prompt, settings, and a secret key).</li>
            <li><strong>You send it</strong> to a specific URL called an <strong>endpoint</strong>.</li>
            <li><strong>The service replies</strong> with structured data — usually <strong>JSON</strong> — containing the answer and metadata such as token usage.</li>
          </ol>
          <p>In this course the <code>nova</code> module plays the role of that service. It runs offline and deterministically, but the shape — messages in, reply + usage out — is the same as a real SDK.</p>`,
        },
        {
          type: 'concept',
          kicker: 'The key',
          title: 'The API key is a password for billing, not a magic switch.',
          html: `<p>An <strong>API key</strong> identifies your account so the provider can charge you and enforce limits. Anyone who has it can spend your money.</p>
          <p>So you never write it into your code. You store it in an environment variable or a <code>.env</code> file that is git-ignored, and your code reads it at runtime. If a key leaks, deleting the file is not enough — you must <strong>rotate</strong> the key, because it may still exist in git history or logs.</p>`,
        },
        {
          type: 'code',
          name: 'round_trip.py',
          caption: 'The same request/response shape you will use with a real provider.',
          code: `import nova

# 1. Build the request: a list of role-tagged messages
messages = [
    {"role": "system", "content": "You are a concise tutor."},
    {"role": "user", "content": "What is a token?"},
]
print("REQUEST:", messages)

# 2. Send it (offline stand-in for a real API call)
reply = nova.chat(messages)

# 3. Read the response
print("REPLY:", reply.content)
print("USAGE:", reply.usage)`,
        },
        {
          type: 'concept',
          kicker: 'Crucial detail',
          title: 'The API is stateless.',
          html: `<p>After the response, the service forgets you. There is no ongoing conversation stored on their side. If you want a second turn, <strong>you</strong> must send the whole history again — including the assistant's previous reply.</p>
          <p>This is why chat apps keep a <code>messages</code> list in their own code. "Memory" in an LLM app is a storage problem you own, not a feature the model provides.</p>`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Beginner trap:</b> calling the model with only the newest user message and expecting it to remember earlier turns. If it is not in the <code>messages</code> list you send, it does not exist for that call.`,
        },
        {
          type: 'quiz',
          q: 'Where does the conversation history live between two API calls?',
          options: [
            'On the model provider’s servers, automatically.',
            'In the model’s weights.',
            'In your application, which must resend it.',
            'In the API key.',
          ],
          answer: 2,
          explain: `Right. The API is stateless. Your app owns the message list. Persistence, trimming, and summarization are all your responsibility — that is Act 04.`,
        },
      ],
    },

    {
      id: 'a0l4',
      title: 'Messages and roles',
      subtitle: 'The tiny data structure that every AI app is built on.',
      minutes: 20,
      xp: 70,
      icon: 'chat',
      objectives: ['Use system/user/assistant roles correctly', 'Build and extend a message list', 'Avoid order mistakes'],
      beats: [
        {
          type: 'concept',
          kicker: 'The shape',
          title: 'A conversation is a list of labelled messages.',
          html: `<p>Every chat API uses a list of small dictionaries. Each one has a <strong>role</strong> (who is speaking) and <strong>content</strong> (what was said).</p>
          <ul>
            <li><code>system</code> — the standing instructions: who the assistant is and the rules it must follow. Usually first, usually unchanged.</li>
            <li><code>user</code> — a message from the human.</li>
            <li><code>assistant</code> — a message the model previously produced.</li>
            <li><code>tool</code> — the result of a tool your code ran (you will meet this in Act 03).</li>
          </ul>
          <p>Order matters. The model reads top to bottom and predicts what comes next. A tool result must stay paired with the assistant message that requested it.</p>`,
        },
        {
          type: 'code',
          name: 'roles.py',
          caption: 'Nothing magical — just a list of dicts.',
          code: `messages = [
    {"role": "system", "content": "You are a concise tutor. Answer in one sentence."},
    {"role": "user", "content": "What is a prompt?"},
    {"role": "assistant", "content": "A prompt is the text you give a model to respond to."},
    {"role": "user", "content": "Give me an example."},
]

for i, m in enumerate(messages):
    print(i, m["role"], "->", m["content"][:48])`,
        },
        {
          type: 'concept',
          kicker: 'Append only',
          title: 'A turn is: add user message → call → add assistant message.',
          html: `<p>This is the heartbeat of a chat app:</p>
          <ol>
            <li>Append the user's message to the list.</li>
            <li>Send <em>the whole list</em> to the model.</li>
            <li>Append the reply as an <code>assistant</code> message.</li>
          </ol>
          <p>Repeat. The list only ever grows (until you deliberately trim or summarize it).</p>`,
        },
        {
          type: 'code',
          name: 'history.py',
          caption: 'Run it twice in your head: notice what the second call sees.',
          code: `import nova

history = [{"role": "system", "content": "You are a concise tutor."}]

def turn(user_text):
    history.append({"role": "user", "content": user_text})
    reply = nova.chat(history)
    history.append({"role": "assistant", "content": reply.content})
    return reply.content

print("TURN 1:", turn("What is a token?"))
print("TURN 2:", turn("And why does it matter?"))
print("--- final history ---")
for m in history:
    print(m["role"], ":", m["content"][:50])`,
        },
        {
          type: 'quiz',
          q: 'You want the assistant to always answer like a strict JSON API. Where should that rule go?',
          options: [
            'In a user message sent once at the start.',
            'In the system message, so it applies to every turn.',
            'In the API key.',
            'In the output text after the call.',
          ],
          answer: 1,
          explain: `Yes. System messages set durable behavior; user messages carry the changing task. Keeping them separate makes the behavior testable and easy to change.`,
        },
      ],
    },

    {
      id: 'a0l5',
      title: 'Python basics, fast',
      subtitle: 'Variables, types, loops, functions — only the parts that appear in agent code.',
      minutes: 15,
      xp: 50,
      icon: 'code',
      objectives: ['Read and write variables and f-strings', 'Use loops and lists', 'Write a small function and class'],
      beats: [
        {
          type: 'concept',
          kicker: 'If you already know this',
          title: 'Use "Choose what you know" on the Path page to skip this lesson.',
          html: `<p>This is a speedrun for people who have never written Python. If variables, loops, and functions are already familiar, skip ahead — nothing later depends on re-learning them.</p>
          <p>We cover only what shows up in agent code. No inheritance, no decorators, no Big-O.</p>`,
        },
        {
          type: 'concept',
          kicker: 'The basics',
          title: 'A variable is a name for a value.',
          html: `<p><code>name = "Ada"</code> stores a string under the name <code>name</code>. Types you will actually meet: <code>str</code> (text), <code>int</code>/<code>float</code> (numbers), <code>bool</code> (True/False), <code>list</code>, and <code>dict</code>.</p>
          <p>An <strong>f-string</strong> lets you put values inside text: <code>f"Hello {name}"</code>. You will use this constantly for prompts and for printing results.</p>`,
        },
        {
          type: 'code',
          name: 'basics.py',
          caption: 'Run it. Change the values and run it again.',
          code: `name = "Ada"
age = 36
is_tutor = True

print(f"{name} is {age} years old.")
print(type(name).__name__, type(age).__name__, type(is_tutor).__name__)

labels = ["system", "user", "assistant"]
labels.append("tool")
print("roles:", labels)`,
        },
        {
          type: 'concept',
          kicker: 'Repetition',
          title: 'A loop does the same thing to every item.',
          html: `<p><code>for item in items:</code> runs the indented block once for each item. Indentation matters in Python — it is how the language knows what belongs inside the loop.</p>`,
        },
        {
          type: 'code',
          name: 'loops.py',
          caption: 'A loop over messages — the shape of every agent step.',
          code: `messages = [
    {"role": "system", "content": "Be concise."},
    {"role": "user", "content": "What is a token?"},
]

for i, message in enumerate(messages):
    print(i, message["role"], "->", message["content"])

for n in range(3):
    print("step", n + 1)`,
        },
        {
          type: 'concept',
          kicker: 'Reusable code',
          title: 'Functions take inputs and return outputs.',
          html: `<p><code>def add(a, b): return a + b</code> defines a function. Later you will describe functions like this to a model as tools.</p>
          <p>A <strong>class</strong> is just a way to bundle data and functions together. You only need to read simple classes — writing them is not required for this course.</p>`,
        },
        {
          type: 'code',
          name: 'functions.py',
          caption: 'Functions and the tiniest useful class.',
          code: `def estimate_tokens(text: str) -> int:
    return max(1, round(len(text) / 4))

class Counter:
    def __init__(self):
        self.value = 0
    def bump(self):
        self.value += 1
        return self.value

print("estimate:", estimate_tokens("Hello, agent world!"))
c = Counter()
print(c.bump(), c.bump())`,
        },
        {
          type: 'quiz',
          q: 'What does indentation control in Python?',
          options: [
            'The colour of the code.',
            'Which statements belong inside a loop, function, or if-block.',
            'How fast the code runs.',
            'Which Python version is used.',
          ],
          answer: 1,
          explain: `Right. Python uses indentation instead of braces. If a line is indented under a <code>for</code> or <code>def</code>, it belongs to that block.`,
        },
      ],
    },

    {
      id: 'a0l6',
      title: 'Python for agents: dicts, JSON, errors',
      subtitle: 'Dicts, lists, JSON, functions, and errors — nothing else, for now.',
      minutes: 25,
      xp: 80,
      icon: 'code',
      objectives: ['Read nested dicts and lists', 'Convert between Python data and JSON', 'Handle errors without hiding them'],
      beats: [
        {
          type: 'concept',
          kicker: 'The only data shapes you need',
          title: 'Almost everything is a dict or a list.',
          html: `<p>A <strong>dict</strong> stores values under keys: <code>{"name": "Ada", "age": 36}</code>. You look a value up with its key: <code>data["name"]</code>.</p>
          <p>A <strong>list</strong> is an ordered sequence: <code>["a", "b", "c"]</code>. You look a value up by its position, starting at zero: <code>items[0]</code>.</p>
          <p>API responses nest them: a dict containing a list containing dicts. Learning to walk that structure is 80% of agent code.</p>`,
        },
        {
          type: 'code',
          name: 'nested.py',
          caption: 'The shape of nearly every API response.',
          code: `response = {
    "choices": [
        {"message": {"role": "assistant", "content": "Paris"}}
    ],
    "usage": {"input_tokens": 12, "output_tokens": 3},
}

text = response["choices"][0]["message"]["content"]
total = response["usage"]["input_tokens"] + response["usage"]["output_tokens"]
print("text:", text)
print("tokens:", total)`,
        },
        {
          type: 'concept',
          kicker: 'The wire format',
          title: 'JSON is dicts and lists written as text.',
          html: `<p>Python dicts live in memory. To send them over the internet they are serialized into <strong>JSON</strong> text — the same shapes, written with double quotes.</p>
          <ul>
            <li><code>json.dumps(obj)</code> — Python object → JSON text (to send).</li>
            <li><code>json.loads(text)</code> — JSON text → Python object (after receiving).</li>
          </ul>
          <p>Never use <code>eval()</code> to parse text from an API. It executes whatever is in the string. Use <code>json.loads</code>, which only parses data.</p>`,
        },
        {
          type: 'code',
          name: 'json_roundtrip.py',
          caption: 'Serialize, send (pretend), parse.',
          code: `import json

payload = {"role": "user", "content": "Hello!"}
wire = json.dumps(payload)
print("on the wire:", wire)

received = json.loads(wire)
print("back in Python:", received["content"])`,
        },
        {
          type: 'concept',
          kicker: 'Functions and failures',
          title: 'Type hints document the shape; exceptions surface the truth.',
          html: `<p>A function is a reusable block: <code>def add(a: int, b: int) -> int:</code>. The <code>: int</code> parts are <strong>type hints</strong> — they do not enforce anything at runtime, but they document what goes in and comes out. Later, the same idea becomes a tool schema for a model.</p>
          <p>APIs fail often. Catch the <em>specific</em> error you expect and handle it. <code>except Exception: return None</code> hides the problem and turns a clear failure into a confusing bug 40 lines later.</p>`,
        },
        {
          type: 'code',
          name: 'errors.py',
          caption: 'Fail where the cause is obvious.',
          code: `import json

def parse(raw):
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        print("bad JSON:", e)
        return None

parse('{"ok": true}')
parse('not json')`,
        },
        {
          type: 'quiz',
          q: 'Why should you use json.loads instead of eval to parse an API response?',
          options: [
            'json.loads is faster in every case.',
            'eval can execute malicious code hidden in the text; json.loads only parses data.',
            'eval does not work on Windows.',
            'json.loads adds type hints automatically.',
          ],
          answer: 1,
          explain: `Exactly. eval runs code. Data from an API (or a model!) must be parsed as data, never executed.`,
        },
      ],
    },

    {
      id: 'a0l7',
      title: 'HTTP, APIs, and secrets in Python',
      subtitle: 'Status codes, retries, and why keys never go in your source file.',
      minutes: 22,
      xp: 70,
      icon: 'server',
      objectives: ['Read an HTTP status code', 'Retry only retryable errors', 'Load a secret from the environment'],
      beats: [
        {
          type: 'concept',
          kicker: 'The wire',
          title: 'HTTP is a request and a response.',
          html: `<p>Your code sends a <strong>request</strong> (method + URL + headers + optional body) and gets a <strong>response</strong> (status code + body, usually JSON).</p>
          <ul>
            <li><code>GET</code> reads data. <code>POST</code> sends data to be processed.</li>
            <li><strong>2xx</strong> = success. <strong>4xx</strong> = you did something wrong. <strong>5xx</strong> = the server failed.</li>
            <li><strong>429</strong> means "slow down" — too many requests.</li>
          </ul>
          <p>Retry <code>429</code> and <code>5xx</code> with increasing delays (backoff) and a little randomness (jitter). Never retry <code>401</code> or <code>400</code> — they will fail identically every time.</p>`,
        },
        {
          type: 'code',
          name: 'retry.py',
          caption: 'A tiny retry helper. The fake_call stands in for a real HTTP request.',
          code: `import random, time

attempts = {"n": 0}

def fake_call():
    attempts["n"] += 1
    if attempts["n"] < 3:
        return 429, None
    return 200, {"answer": 42}

def request_with_retry(fn, max_tries=4):
    for attempt in range(max_tries):
        status, body = fn()
        if 200 <= status < 300:
            return body
        if status == 429 or status >= 500:
            delay = (2 ** attempt) + random.uniform(0, 0.3)
            print(f"retry in {delay:.2f}s (status {status})")
            time.sleep(min(delay, 0.3))
            continue
        raise RuntimeError(f"non-retryable status {status}")
    raise RuntimeError("gave up after retries")

print("result:", request_with_retry(fake_call))`,
        },
        {
          type: 'concept',
          kicker: 'Secrets',
          title: 'Keys belong in the environment, not in your code.',
          html: `<p>A <code>.env</code> file holds key-value pairs like <code>OPENAI_API_KEY=sk-...</code> and is git-ignored. Your code reads the value at runtime with <code>os.environ.get("OPENAI_API_KEY")</code>.</p>
          <p>If a key leaks, rotate it. Deleting a line from a file does not remove it from git history or logs.</p>`,
        },
        {
          type: 'code',
          name: 'secrets.py',
          caption: 'Read a key without ever printing it.',
          code: `import os

key = os.environ.get("NOVA_API_KEY", "not-configured")
print("configured:", key != "not-configured")
print("masked:", "****" + key[-4:] if key != "not-configured" else "(none)")`,
        },
        {
          type: 'quiz',
          q: 'Which response should you retry with exponential backoff?',
          options: [
            '400 Bad Request',
            '401 Unauthorized',
            '429 Too Many Requests',
            '404 Not Found',
          ],
          answer: 2,
          explain: `Right. 429 and 5xx are transient. A 400 or 401 means the request itself is wrong — retrying it just repeats the same mistake.`,
        },
      ],
    },

    {
      id: 'a0l8',
      title: 'FastAPI: your first endpoint',
      subtitle: 'The API boundary your agent needs once it talks to the outside world.',
      minutes: 28,
      xp: 90,
      icon: 'server',
      objectives: ['Describe what FastAPI does', 'Validate a request with a model', 'Map errors to clean HTTP responses'],
      beats: [
        {
          type: 'concept',
          kicker: 'Why an API at all',
          title: 'An agent service needs a front door.',
          html: `<p><strong>FastAPI</strong> is a Python library for building HTTP APIs. You write functions; FastAPI turns them into URLs, validates incoming data, and returns JSON.</p>
          <p>This is the <strong>API boundary</strong>: the place where outside requests enter your agent. It is where you validate input, attach a run id for tracing, set timeouts, and decide what errors look like to callers.</p>
          <p>Here we use a tiny offline stand-in called <code>fastapi_lite</code> with the same shape (routes, models, <code>TestClient</code>), so you can press Run without installing anything. When you have FastAPI installed, the only change is the import line.</p>`,
        },
        {
          type: 'code',
          name: 'main.py',
          caption: 'Offline stand-in with the same shape as real FastAPI. Press Run — no install needed.',
          code: `from fastapi_lite import FastAPI, HTTPException, BaseModel, TestClient

app = FastAPI()

class AskRequest(BaseModel):
    question: str

@app.post("/ask")
def ask(req: AskRequest):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="question is required")
    return {"answer": "...", "run_id": "run_123"}

client = TestClient(app)
good = client.post("/ask", json={"question": "What is a token?"})
print("OK:", good.status_code, good.json())
bad = client.post("/ask", json={"question": "   "})
print("BAD:", bad.status_code, bad.json())`,
        },
        {
          type: 'concept',
          kicker: 'Validation',
          title: 'The model at the boundary is a contract.',
          html: `<p><code>AskRequest</code> above is a typed contract. FastAPI rejects malformed requests before your agent code ever runs, and returns a clear 422 error.</p>
          <p>Inside your handler, validate <em>meaning</em> too: an empty string is valid text but not a useful question. That is <strong>semantic validation</strong> — the same idea you will use on model output later.</p>`,
        },
        {
          type: 'code',
          name: 'stream.py',
          caption: 'Illustrative streaming shape — runnable here as a plain generator.',
          code: `def tokens():
    for piece in ["A ", "short ", "answer."]:
        yield piece

# In FastAPI: return StreamingResponse(tokens(), media_type="text/plain")
print("".join(tokens()))

# Never append each chunk as a separate chat message:
# collect them and add ONE assistant message when the stream ends.`,
        },
        {
          type: 'quiz',
          q: 'What is the main job of the API boundary in an agent service?',
          options: [
            'To make the model smarter.',
            'To validate input, map errors, enforce limits, and attach a run id for tracing.',
            'To store the conversation forever.',
            'To replace the system prompt.',
          ],
          answer: 1,
          explain: `Right. The boundary is your code, not the model. It is where you decide what is allowed in and what callers see when something fails.`,
        },
      ],
    },

    {
      id: 'a0cap',
      title: 'Capstone · First contact',
      subtitle: 'Your first complete round trip: build, send, read, report.',
      minutes: 30,
      xp: 120,
      icon: 'target',
      capstone: true,
      objectives: ['Build a message list with two roles', 'Call the model and read its reply', 'Print token usage in a predictable format'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Everything from this act, in one small program.',
          html: `<p>You will write a function called <code>ask(question)</code> that builds a system + user message list, calls the model, and prints both the answer and the total token count.</p>
          <p>This is the same shape you will use with a real provider for the rest of the course. The only thing that changes later is the line that performs the call.</p>`,
        },
        {
          type: 'code',
          name: 'first_contact.py',
          caption: 'Study the flow, then build it yourself below.',
          code: `import nova

messages = [
    {"role": "system", "content": "You are a concise tutor."},
    {"role": "user", "content": "Explain tokens in one sentence."},
]
reply = nova.chat(messages)
print("answer:", reply.content)
print("tokens:", reply.usage["input_tokens"] + reply.usage["output_tokens"])`,
        },
        {
          type: 'challenge',
          prompt: `Complete <code>ask(question)</code>. It must (1) build a <code>messages</code> list with a system message and a user message, (2) call <code>nova.chat(messages)</code>, (3) print the reply with a <code>NOVA:</code> prefix, and (4) print <code>tokens=N</code> where N is input + output tokens.`,
          starter: `import nova

SYSTEM = "You are a concise tutor. Answer in one sentence."

def ask(question: str) -> None:
    messages = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": question},
    ]
    reply = nova.chat(messages)
    # TODO: print the reply content with a NOVA: prefix
    # TODO: print total tokens as: tokens=<input+output>
    pass

ask("Explain tokens in one sentence.")
`,
          checks: [
            { label: 'Prints a model answer', type: 'stdout_contains', value: '[offline-nova]' },
            { label: 'Prints tokens=N', type: 'regex', value: 'tokens=\\d+' },
          ],
          hint: 'print("NOVA:", reply.content) then print(f"tokens={reply.usage[\'input_tokens\'] + reply.usage[\'output_tokens\']}")',
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>You now have the whole pattern.</b> Everything an agent does is built from this: put text in a message list, call a model, read structured output, and use your own code for anything the model cannot be trusted to do.`,
        },
        {
          type: 'quiz',
          q: 'In the program you just wrote, which part supplied the "memory" of the conversation?',
          options: [
            'The API server remembered it.',
            'The model weights changed.',
            'The messages list your code built and resent.',
            'The system prompt was regenerated.',
          ],
          answer: 2,
          explain: `Right. The messages list is the memory. That is why almost every later chapter is really about managing that list.`,
        },
        {
          type: 'feynman',
          prompt: 'Describe the full round trip you just built, from your question to the printed answer.',
          placeholder: 'My string goes into… then the model returns… then I print…',
        },
      ],
    },
  ],
};
