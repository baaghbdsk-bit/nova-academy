// ACT 02 — VOICE. Give NOVA language: how LLMs work, and how to make them obey.
export const act2 = {
  id: 'act-2',
  num: '02',
  title: 'VOICE',
  codename: 'Language',
  topic: 'How a model turns instructions into output — and how to make that reliable',
  skills: ['Temperature & sampling', 'Prompt contracts', 'Structured JSON'],
  desc: 'Understand what is actually happening inside a model call — then turn vague prompts into reliable contracts.',
  color: 'indigo',
  lessons: [
    {
      id: 'a2l1',
      title: 'What a model actually is',
      subtitle: 'Next-token prediction, temperature, and the two myths that cause bad design.',
      minutes: 20,
      xp: 60,
      icon: 'brain',
      objectives: ['Explain next-token prediction', 'Know what temperature does', 'Stop expecting memory or truth'],
      beats: [
        {
          type: 'concept',
          kicker: 'Under the hood',
          title: 'It predicts the next token. That is the whole trick.',
          html: `<p>A large language model is a function that takes a sequence of tokens and returns a <strong>probability distribution over the next token</strong>. Pick one, append it, repeat. That's generation.</p>
          <p>Everything else — reasoning, code, empathy — is an emergent consequence of doing that extremely well over enormous amounts of text. You don't need the math. You need the consequences:</p>
          <ul>
            <li>It has <strong>no memory</strong> between calls. Any "memory" is text you resend.</li>
            <li>It has <strong>no ground truth</strong>. It produces plausible continuations, which are usually right and sometimes confidently wrong.</li>
            <li>It is <strong>not deterministic</strong>. The same prompt can yield different output.</li>
          </ul>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Design consequence:</b> because the model has no memory and no truth, <b>your harness must supply context and verify facts.</b> That single sentence explains tools, RAG, and evals — the next five acts.`,
        },
        {
          type: 'concept',
          kicker: 'The dial',
          title: 'Temperature is a randomness knob, not an intelligence knob.',
          html: `<p>Low temperature (0–0.3) concentrates probability on likely tokens: stable, repeatable, good for extraction and code. High temperature (0.8–1.2) flattens the distribution: varied, creative, good for brainstorming.</p>
          <p>Crucially, <strong>temperature 0 is not a guarantee of determinism.</strong> Batching and hardware can still vary results. Never build tests that assert an exact string.</p>`,
        },
        {
          type: 'demo',
          demo: 'temperature',
          title: 'Turn the dial',
          desc: 'Drag the temperature and watch a toy next-token distribution flatten or sharpen. This is the only thing the parameter does.',
        },
        {
          type: 'concept',
          kicker: 'Two myths',
          title: 'It is not searching the internet, and it is not "thinking" like you.',
          html: `<p><strong>Myth 1: "It looked it up."</strong> No. Unless you gave it a tool or retrieved text, it is producing a plausible continuation from training data. That's why it can invent a citation that looks perfect.</p>
          <p><strong>Myth 2: "It remembered our conversation."</strong> No. The API is stateless. You send the entire history every time. If you don't resend it, it's gone.</p>
          <p>Both myths lead to the same bug: trusting output you never grounded. The fix is architectural, not prompt wording.</p>`,
        },
        {
          type: 'quiz',
          q: 'You close your app, reopen it, and the model has "forgotten" the conversation. What is the correct explanation?',
          options: [
            'The model\'s memory expired and needs to be refreshed.',
            'The API is stateless; your app stopped resending the message history.',
            'You need a bigger context window.',
            'The model was retrained overnight.',
          ],
          answer: 1,
          explain: `Exactly. There is no server-side memory to expire. Conversation state lives in <em>your</em> list of messages. If you don't persist and resend it, it never existed. That's why Act 04 is about memory as a storage problem.`,
        },
      ],
    },

    {
      id: 'a2l2',
      title: 'The message format',
      subtitle: 'Roles, history, and why context grows quadratically.',
      minutes: 18,
      xp: 60,
      icon: 'chat',
      objectives: ['Use system/user/assistant correctly', 'Understand append-only history', 'See why long chats get expensive'],
      beats: [
        {
          type: 'concept',
          kicker: 'The protocol',
          title: 'A conversation is a list of role-tagged messages.',
          html: `<p>Every chat API speaks some version of this:</p>
          <ul>
            <li><strong>system</strong> — durable identity and rules ("You are a terse Python tutor")</li>
            <li><strong>user</strong> — the current request</li>
            <li><strong>assistant</strong> — what the model said (including tool calls, later)</li>
            <li><strong>tool</strong> — the result of a tool you ran (Act 03)</li>
          </ul>
          <p>The model sees the whole list, in order, and predicts the next assistant message. Your job is to curate that list.</p>`,
        },
        {
          type: 'code',
          name: 'history.py',
          caption: 'A conversation is append-only. Notice how the list grows every turn.',
          code: `import nova

history = [{"role": "system", "content": "You are a concise tutor."}]

def turn(user_text: str) -> str:
    history.append({"role": "user", "content": user_text})
    reply = nova.chat(history)
    history.append({"role": "assistant", "content": reply.content})
    return reply.content

print(turn("What is a token?"))
print(turn("And why do they matter?"))

for m in history:
    print(m["role"], "->", m["content"][:40])`,
        },
        {
          type: 'demo',
          demo: 'contextcost',
          title: 'The quadratic bill',
          desc: 'Every turn resends the whole history. Drag the conversation length and watch input tokens grow — this is why naive chat gets expensive fast.',
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Gotcha:</b> never edit or remove messages in the middle of a tool-calling loop. History is order-sensitive; breaking the pairing between an assistant tool call and its result produces a 400. Append only, and trim deliberately.`,
        },
        {
          type: 'quiz',
          q: 'A 30-turn chat feels sluggish and expensive. Where is the cost coming from?',
          options: [
            'The model gets slower as it learns you.',
            'Each turn resends the entire growing history as input tokens.',
            'The output tokens multiply each turn.',
            'The system prompt is re-generated every time.',
          ],
          answer: 1,
          explain: `Right. Input tokens scale with total history length, so cumulative cost grows roughly quadratically. The fixes are trimming, summarizing (compaction), and caching — all Act 04 material.`,
        },
        {
          type: 'feynman',
          prompt: 'Why does a chat get more expensive the longer it goes? Explain it without using the word "token".',
          placeholder: 'Because every time I ask something, the app sends… so by turn ten…',
        },
      ],
    },

    {
      id: 'a2l3',
      title: 'Prompts are contracts',
      subtitle: 'Structure, examples, and constraints that survive contact with a real model.',
      minutes: 22,
      xp: 70,
      icon: 'target',
      objectives: ['Write a prompt with role, task, format, constraints', 'Use examples and delimiters', 'Know what prompting cannot fix'],
      beats: [
        {
          type: 'concept',
          kicker: 'Beyond "be helpful"',
          title: 'A good prompt reads like a spec, not a wish.',
          html: `<p>Vague prompts produce vague output, and vague output is impossible to test. A reliable prompt has four parts:</p>
          <ol>
            <li><strong>Role</strong> — who the model is, and what it is not</li>
            <li><strong>Task</strong> — the one job, stated plainly</li>
            <li><strong>Format</strong> — the exact shape of the answer</li>
            <li><strong>Constraints</strong> — what to do when unsure, what never to do</li>
          </ol>
          <p>If you can't write the format, you don't have a spec yet — you have a hope.</p>`,
        },
        {
          type: 'code',
          name: 'spec_prompt.py',
          caption: 'Same request, two prompts. The second is testable.',
          code: `# Vague
"Summarize this."

# Spec
"""You are a technical editor.
TASK: Summarize the text between <doc> tags in exactly 3 bullet points.
FORMAT: Each bullet starts with "- " and is under 15 words.
CONSTRAINTS: Use only facts present in the document.
If the document is empty, reply exactly: NO_CONTENT.
<doc>
{text}
</doc>"""`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Delimiters are your friend.</b> Wrap untrusted input in tags like <code>&lt;doc&gt;…&lt;/doc&gt;</code>. It tells the model where data starts and ends — and it is your first (weak) defense against prompt injection, which Act 07 covers properly.`,
        },
        {
          type: 'concept',
          kicker: 'Few-shot',
          title: 'One good example beats three paragraphs of instruction.',
          html: `<p>Models are pattern completers. If you show two input→output pairs in the exact format you want, you often don't need to describe the format at all.</p>
          <p>But examples have a cost: they consume context on every call, and a bad example teaches the wrong pattern. Use examples for <em>style and edge cases</em>, not for facts.</p>`,
        },
        {
          type: 'code',
          name: 'few_shot.py',
          caption: 'Demonstrate the shape instead of describing it.',
          code: `PROMPT = """Classify sentiment as POS, NEG, or NEU.

Text: "This is the best purchase I've made all year."
Label: POS

Text: "It arrived broken and support ignored me."
Label: NEG

Text: "It is a chair. It has four legs."
Label: NEU

Text: "{input}"
Label:"""`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>What prompting cannot fix:</b> missing knowledge, arithmetic, live data, or a requirement that changes per user. Those need tools (Act 03) and retrieval (Act 04). Reaching for cleverer wording when you need a tool is the most common dead end in this field.`,
        },
        {
          type: 'quiz',
          q: 'Your prompt asks for "a short summary" and the model returns wildly different lengths each run. What is the right fix?',
          options: [
            'Lower the temperature to 0 and hope.',
            'Specify an exact format: e.g. "exactly 3 bullets, each under 15 words".',
            'Add "please be consistent" to the prompt.',
            'Switch models.',
          ],
          answer: 1,
          explain: `Yes — make the contract measurable. "Short" is not a spec; "3 bullets, each under 15 words" is. Temperature 0 helps a little but cannot fix an undefined requirement.`,
        },
      ],
    },

    {
      id: 'a2l4',
      title: 'Structured output',
      subtitle: 'Make the model return data your code can trust — and repair it when it doesn\'t.',
      minutes: 24,
      xp: 80,
      icon: 'braces',
      objectives: ['Request JSON with a schema', 'Strip fences and validate', 'Build a repair loop'],
      beats: [
        {
          type: 'concept',
          kicker: 'The 2026 version of prompting',
          title: 'The goal is not a nice answer. It is a parseable one.',
          html: `<p>If a human reads the output, prose is fine. If <em>code</em> reads it, you need structure. And models are not reliable formatters — they wrap JSON in markdown fences, add "Here you go:", use single quotes, or truncate mid-object.</p>
          <p>The professional pattern is <strong>schema-first</strong>: define the shape you need, ask for it, validate it, and repair on failure. The schema is the contract; validation errors are just another prompt.</p>`,
        },
        {
          type: 'code',
          name: 'extract.py',
          caption: 'Fences, then parse, then validate. In that order.',
          code: `import json, re

def strip_fences(s: str) -> str:
    s = s.strip()
    if s.startswith("\`\`\`"):
        s = s.split("\\n", 1)[1]          # drop the opening fence line
        s = s.rsplit("\`\`\`", 1)[0]      # drop the closing fence
    return s.strip()

def parse_json(raw: str) -> dict:
    return json.loads(strip_fences(raw))

print(parse_json('Here you go:\\n\`\`\`json\\n{"name": "Ada"}\\n\`\`\`'))`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Never <code>eval()</code> model output.</b> It is untrusted text. <code>json.loads</code> plus a schema check, or nothing.`,
        },
        {
          type: 'concept',
          kicker: 'The repair loop',
          title: 'When parsing fails, tell the model exactly what broke.',
          html: `<p>A parse failure is not a dead end — it's information. Feed the error back, ask for a corrected object, and cap the attempts. Two repairs fix the vast majority of malformed output; if it still fails, return a typed error rather than garbage.</p>
          <p>This is the same idea as Pydantic validation: <strong>fail at the boundary, with a message specific enough to act on.</strong></p>`,
        },
        {
          type: 'code',
          name: 'repair.py',
          caption: 'Bounded, honest, and it never silently returns junk.',
          code: `def extract(prompt: str, attempts: int = 3) -> dict:
    error = None
    for _ in range(attempts):
        ask = prompt if error is None else f"{prompt}\\n\\nYour last reply failed: {error}\\nReturn valid JSON only."
        raw = nova.complete(ask)
        try:
            data = parse_json(raw)
            if not isinstance(data.get("name"), str):
                raise ValueError("missing string field: name")
            return data
        except (json.JSONDecodeError, ValueError) as e:
            error = str(e)
    raise RuntimeError(f"could not get valid JSON: {error}")`,
        },
        {
          type: 'challenge',
          prompt: `Write <code>extract_person(raw)</code> that strips markdown fences, parses JSON, and returns a dict with a guaranteed string <code>name</code>. Raise <code>ValueError</code> if <code>name</code> is missing. Test it on the messy string below.`,
          starter: `import json

def extract_person(raw: str) -> dict:
    # 1. strip \`\`\` fences if present
    # 2. json.loads
    # 3. require a string "name" field, else raise ValueError
    pass

messy = 'Sure! Here is the JSON:\\n\`\`\`json\\n{"name": "Ada Lovelace", "age": 36}\\n\`\`\`'
person = extract_person(messy)
print("name:", person["name"])

try:
    extract_person('{"age": 3}')
except ValueError as e:
    print("rejected:", e)`,
          checks: [
            { label: 'Extracts the name', type: 'stdout_contains', value: 'Ada Lovelace' },
            { label: 'Rejects the nameless object', type: 'stdout_contains', value: 'rejected' },
          ],
          hint: 'Strip the fence by splitting on "```" and taking the middle chunk, or use the strip_fences pattern. Then check isinstance(data.get("name"), str).',
        },
        {
          type: 'quiz',
          q: 'Why is feeding the validation error back to the model better than regex-patching the bad JSON?',
          options: [
            'It uses fewer tokens.',
            'Regex is not allowed in Python.',
            'The error tells the model exactly what to fix, so it can produce a correct object instead of a hacked string.',
            'It makes the model run faster.',
          ],
          answer: 2,
          explain: `Exactly. Regex patches the symptom and breaks on the next variation. A precise error message lets the model repair the actual problem — and it keeps your code honest about what "valid" means.`,
        },
      ],
    },

    {
      id: 'a2cap',
      title: 'Capstone · Prompt Forge',
      subtitle: 'Turn messy text into validated JSON, with a repair loop and a clear failure mode.',
      minutes: 45,
      xp: 150,
      icon: 'target',
      capstone: true,
      objectives: ['Design a schema-first prompt', 'Parse and validate reliably', 'Handle failure without silent corruption'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Build the extractor every real app needs.',
          html: `<p>Every product that reads messy input — emails, receipts, job posts — needs this: <strong>text in, validated structured data out, honest failure when it can't.</strong></p>
          <p>You'll write the prompt, the parser, and the repair loop. We'll simulate the model with <code>nova</code>, but the harness is real.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Build <code>extract(text)</code> that returns <code>{"name": str, "role": str}</code>. Use a prompt with a schema, parse the reply, and validate both fields are non-empty strings. If parsing fails after 2 attempts, raise <code>ValueError</code>. Print the result for the sample text.`,
          starter: `import json, nova

SCHEMA_PROMPT = """Extract the person's name and role.
Return ONLY JSON: {"name": "...", "role": "..."}
Text: {text}"""

def extract(text: str) -> dict:
    error = None
    for attempt in range(2):
        raw = nova.complete(SCHEMA_PROMPT.format(text=text))
        try:
            data = json.loads(raw)
            # TODO: validate name and role are non-empty strings
            return data
        except Exception as e:
            error = e
    raise ValueError(f"extraction failed: {error}")

# The offline model returns {"status": "ok", "answer": 42} for "json" prompts,
# so this will exercise your validation path.
print(extract("Ada Lovelace, mathematician"))`,
          checks: [
            { label: 'Runs without crashing', type: 'runs' },
            { label: 'Handles invalid model output (prints or raises cleanly)', type: 'any' },
          ],
          hint: 'After json.loads, check isinstance(data.get("name"), str) and data["name"].strip(). Raise ValueError inside the try so the loop catches it. The offline model may not return the right shape — that is the point: your harness must notice.',
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>With a real model:</b> add a JSON schema (or the provider's structured-output mode) and the success rate jumps. But keep the validation and repair loop — structured output reduces malformed JSON, it does not eliminate wrong values.`,
        },
        {
          type: 'quiz',
          q: 'The extractor returns `{"name": "", "role": "engineer"}`. Your code accepts it. What did you forget?',
          options: [
            'A temperature setting.',
            'Semantic validation — the shape is valid but the value is empty.',
            'A larger model.',
            'A second API call.',
          ],
          answer: 1,
          explain: `Right. Parsing proves it is JSON; validation proves it is <em>useful</em>. Always check the values you depend on, not just the types.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain schema-first prompting to someone who thinks "just ask nicely" is enough.',
          placeholder: 'The problem with asking nicely is… so instead I define… and when it breaks I…',
        },
      ],
    },
  ],
};
