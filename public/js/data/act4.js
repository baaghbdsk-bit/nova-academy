// ACT 04 — MEMORY. Give NOVA context: embeddings, retrieval, and the discipline of a budget.
export const act4 = {
  id: 'act-4',
  num: '04',
  title: 'MEMORY',
  codename: 'Context',
  topic: 'Embeddings, retrieval, and context treated as a budget instead of free space',
  skills: ['Embeddings & cosine', 'RAG from scratch', 'Context engineering'],
  desc: 'Context is a budget, not free space. Learn embeddings, RAG, and the context-engineering skills that separate demos from products.',
  color: 'violet',
  lessons: [
    {
      id: 'a4l1',
      title: 'Context is the bottleneck',
      subtitle: 'Why "just use a bigger window" is not a strategy.',
      minutes: 16,
      xp: 60,
      icon: 'database',
      objectives: ['Explain context rot', 'Know why irrelevant context hurts', 'Think in budgets'],
      beats: [
        {
          type: 'concept',
          kicker: 'The constraint',
          title: 'Every call is a fresh, finite stage.',
          html: `<p>The model only knows what is in the current request. That window is large now — but it is still a <strong>budget</strong>, and spending it badly makes answers worse, not better.</p>
          <p>Three things go wrong as context fills:</p>
          <ul>
            <li><strong>Cost</strong> — you pay for every token, every turn.</li>
            <li><strong>Latency</strong> — more input, slower response.</li>
            <li><strong>Context rot</strong> — buried or irrelevant text dilutes attention; quality degrades even when it "fits".</li>
          </ul>`,
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Counter-intuitive but true:</b> adding irrelevant context makes output <em>worse</em>, not neutral. The skill is not "fit more in" — it is "put the right 5% in".`,
        },
        {
          type: 'concept',
          kicker: 'The escape hatch',
          title: 'If the corpus is small, just put it in the prompt.',
          html: `<p>RAG is not mandatory. Under roughly 200k tokens (~500 pages), stuffing the whole document into the prompt is simpler, more accurate, and easier to debug than building a retrieval pipeline.</p>
          <p>Build retrieval when the corpus is too big, changes often, or needs access control. Not because it sounds advanced.</p>`,
        },
        {
          type: 'demo',
          demo: 'contextbudget',
          title: 'Spend the budget',
          desc: 'Add blocks of context and watch cost and signal quality move in opposite directions. Notice when adding more stops helping.',
        },
        {
          type: 'quiz',
          q: 'Your RAG app has a 200k-token window and a 40-page manual. What is the simplest good design?',
          options: [
            'Build a vector database and chunk the manual.',
            'Put the whole manual in the prompt — it fits, and retrieval adds failure modes.',
            'Fine-tune a model on the manual.',
            'Ask the user to paste the relevant page.',
          ],
          answer: 1,
          explain: `Yes. At 40 pages, retrieval is complexity without benefit. Start simple; add RAG when size, freshness, or permissions actually demand it.`,
        },
      ],
    },

    {
      id: 'a4l2',
      title: 'Embeddings, intuitively',
      subtitle: 'Turn meaning into vectors, then measure closeness with cosine.',
      minutes: 22,
      xp: 70,
      icon: 'vector',
      objectives: ['Explain what an embedding represents', 'Compute cosine similarity', 'Know what embeddings are bad at'],
      beats: [
        {
          type: 'concept',
          kicker: 'The idea',
          title: 'An embedding is a coordinate for meaning.',
          html: `<p>An embedding model turns text into a list of numbers — a vector. Texts with similar meaning land close together in that space, even if they share no words.</p>
          <p>"How do I reset my password?" and "I forgot my login credentials" end up near each other. That is the magic trick behind semantic search.</p>`,
        },
        {
          type: 'code',
          name: 'similarity.py',
          caption: 'Cosine similarity: the angle between two vectors, from -1 to 1.',
          code: `import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb + 1e-9)

# 1.0 = same direction, 0 = unrelated, negative = opposite`,
        },
        {
          type: 'demo',
          demo: 'embedding',
          title: 'Compare two sentences',
          desc: 'This runs a tiny hashed bag-of-words embedding in your browser. It is not a real model, but the geometry — and the failure modes — are the same.',
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Embeddings capture similarity, not truth.</b> "The refund policy is 30 days" and "The refund policy is 90 days" are extremely similar vectors. Retrieval finds the passage; it does not verify the fact.`,
        },
        {
          type: 'concept',
          kicker: 'The gotcha',
          title: 'Same model for index and query, or silent garbage.',
          html: `<p>If you embed documents with model A and the question with model B, the vectors live in different spaces. Sometimes it errors; often it just returns nonsense, which is worse.</p>
          <p>Also: normalize vectors once at index time, and store the model name alongside the index. When you upgrade the embedding model, <strong>re-index everything.</strong></p>`,
        },
        {
          type: 'quiz',
          q: 'Your semantic search returns confident but irrelevant results after you upgraded the embedding model for queries only. Why?',
          options: [
            'The new model is worse.',
            'Index and query vectors are now in different spaces.',
            'Cosine similarity is broken.',
            'You need a bigger context window.',
          ],
          answer: 1,
          explain: `Exactly. Embeddings are only comparable within the same model's space. Upgrade means re-index. Store the model name with the index so this can't happen silently.`,
        },
      ],
    },

    {
      id: 'a4l3',
      title: 'RAG without the hype',
      subtitle: 'Chunk, retrieve, stuff, cite. A list of floats is a valid vector store.',
      minutes: 26,
      xp: 80,
      icon: 'search',
      objectives: ['Chunk documents sensibly', 'Rank by similarity and cite sources', 'Debug retrieval before blaming the model'],
      beats: [
        {
          type: 'concept',
          kicker: 'What RAG actually is',
          title: 'Retrieval + prompt stuffing. That is the whole thing.',
          html: `<ol>
            <li><strong>Chunk</strong> the documents into passages</li>
            <li><strong>Embed</strong> each chunk and store the vectors</li>
            <li><strong>Embed</strong> the question</li>
            <li><strong>Rank</strong> chunks by similarity, take the top few</li>
            <li><strong>Stuff</strong> those chunks into the prompt with citations</li>
          </ol>
          <p>No database required to start. A Python list and a <code>sorted()</code> works to ~10k chunks. Reach for a vector DB when scale or filtering forces it.</p>`,
        },
        {
          type: 'code',
          name: 'mini_rag.py',
          caption: 'The entire pipeline in one screen.',
          code: `import nova

DOCS = [
    {"id": "refunds", "text": "Refunds are accepted within 30 days of purchase."},
    {"id": "shipping", "text": "Standard shipping takes 3 to 5 business days."},
    {"id": "support", "text": "Support is available Monday to Friday, 9am to 5pm."},
]

index = [(d, nova.embed(d["text"])) for d in DOCS]

def retrieve(question: str, k: int = 2):
    q = nova.embed(question)
    scored = [(nova.cosine(q, vec), d) for d, vec in index]
    scored.sort(reverse=True, key=lambda pair: pair[0])
    return scored[:k]

for score, doc in retrieve("how long do I have to return something?"):
    print(round(score, 3), doc["id"])`,
        },
        {
          type: 'callout',
          variant: 'tip',
          html: `<b>Chunking is a ranking decision.</b> Too big and the answer gets diluted; too small and there's no context. Start around 300–600 tokens with a little overlap, then measure. There is no universal correct size.`,
        },
        {
          type: 'concept',
          kicker: 'Debugging',
          title: 'When the answer is bad, print the retrieved chunks first.',
          html: `<p>Roughly 80% of "the model is dumb" is "retrieval returned the wrong paragraph". Before touching the prompt, inspect what was retrieved and at what score.</p>
          <p>Quality ladder, in order of payoff: metadata filters → better chunking → query rewriting → hybrid search (keyword + vector) → reranking. Reranking is usually the single biggest jump once the basics are right.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Build a retriever over the three docs. Given "I want to send it back", print the id of the top result, then the score rounded to 3 decimals. It should be <code>refunds</code>.`,
          starter: `import nova

DOCS = [
    {"id": "refunds",  "text": "Refunds are accepted within 30 days of purchase."},
    {"id": "shipping", "text": "Standard shipping takes 3 to 5 business days."},
    {"id": "support",  "text": "Support is available Monday to Friday, 9am to 5pm."},
]

index = [(d, nova.embed(d["text"])) for d in DOCS]

def retrieve(question, k=1):
    q = nova.embed(question)
    scored = [(nova.cosine(q, vec), d) for d, vec in index]
    scored.sort(reverse=True, key=lambda pair: pair[0])
    return scored[:k]

# TODO: retrieve for "I want to send it back" and print id + rounded score
`,
          checks: [
            { label: 'Top result is refunds', type: 'stdout_contains', value: 'refunds' },
            { label: 'Prints a numeric score', type: 'regex', value: '\\d+\\.\\d{3}' },
          ],
          hint: 'score, doc = retrieve("I want to send it back")[0]; print(doc["id"]); print(round(score, 3))',
        },
        {
          type: 'quiz',
          q: 'A RAG answer is wrong. What should you check first?',
          options: [
            'Switch to a bigger model.',
            'Print the retrieved chunks and scores.',
            'Increase the temperature.',
            'Rewrite the system prompt.',
          ],
          answer: 1,
          explain: `Always. If retrieval missed the relevant passage, no prompt or model upgrade will save you. Inspect the evidence before touching the generator.`,
        },
      ],
    },

    {
      id: 'a4l4',
      title: 'Context engineering',
      subtitle: 'Compaction, notes, subagents, and memory that expires.',
      minutes: 24,
      xp: 75,
      icon: 'layers',
      objectives: ['Apply compaction at the right threshold', 'Use external notes as memory', 'Design memory that can be forgotten'],
      beats: [
        {
          type: 'concept',
          kicker: 'The highest-leverage skill',
          title: 'Maintain a useful, bounded information set as the agent works.',
          html: `<p>That's the working definition of context engineering. It is not "write a better prompt" — it is deciding what the model sees at each step, and what it must not.</p>
          <p>Three complementary techniques for long tasks:</p>
          <ul>
            <li><strong>Compaction</strong> — summarize a near-full window, then continue from the summary.</li>
            <li><strong>Notes</strong> — the agent writes decisions and open questions to a file, and re-reads it after a reset.</li>
            <li><strong>Subagents</strong> — a coordinator holds the plan; helpers get clean windows and return distilled results.</li>
          </ul>`,
        },
        {
          type: 'code',
          name: 'compact.py',
          caption: 'Compact before the window is full — around 65–75% — not after it breaks.',
          code: `def maybe_compact(messages, budget_tokens=120_000, threshold=0.7):
    used = count_tokens(messages)
    if used < budget_tokens * threshold:
        return messages

    summary = llm([{
        "role": "user",
        "content": "Summarize this work log. Keep: decisions, constraints, "
                   "open bugs, and the current goal. Drop chit-chat.\\n\\n"
                   + render(messages),
    }])

    return [
        {"role": "system", "content": "Summary of work so far:\\n" + summary},
        *messages[-2:],   # keep the most recent exchange verbatim
    ]`,
        },
        {
          type: 'callout',
          variant: 'warn',
          html: `<b>Compaction is lossy by design.</b> The art is what you keep. Architectural decisions, constraints, and unresolved bugs matter; pleasantries do not. Recency alone is a weak rule — the thing you must not forget may be 40 turns old.`,
        },
        {
          type: 'concept',
          kicker: 'Memory that expires',
          title: 'A stale memory is worse than no memory.',
          html: `<p>"Long-term memory" is just storage plus a retrieval policy. And memory needs metadata: when it was learned, where it came from, and when it should expire.</p>
          <p>An agent that remembers "auth uses JWT" after your team migrated to sessions will confidently defend a wrong prior. Build <strong>invalidation</strong> and <strong>forget-on-request</strong> from day one.</p>`,
        },
        {
          type: 'demo',
          demo: 'compaction',
          title: 'Choose what survives',
          desc: 'A window is filling up. Pick what the summary must keep, then see what the agent forgets. There is no free lunch.',
        },
        {
          type: 'quiz',
          q: 'Which belongs in a compaction summary?',
          options: [
            'The full transcript, verbatim.',
            'The user\'s greeting and small talk.',
            'Decisions, constraints, open bugs, and the current goal.',
            'Every tool output, including duplicates.',
          ],
          answer: 2,
          explain: `Yes. Keep what changes future decisions. Transcripts and chit-chat are noise; losing a constraint is how an agent "forgets" the one thing that mattered.`,
        },
        {
          type: 'feynman',
          prompt: 'Explain context engineering to someone who thinks it means "writing good prompts".',
          placeholder: 'Prompting is about one message; context engineering is about… and the three tools I have are…',
        },
      ],
    },

    {
      id: 'a4cap',
      title: 'Capstone · Ask My Notes',
      subtitle: 'A cited Q&A system over your own documents — retrieval you can debug.',
      minutes: 50,
      xp: 170,
      icon: 'target',
      capstone: true,
      objectives: ['Build an index and retrieve top-k', 'Cite the source of every claim', 'Say "I don\'t know" when retrieval is weak'],
      beats: [
        {
          type: 'concept',
          kicker: 'Proof of work',
          title: 'Build a RAG you can actually trust.',
          html: `<p>You'll index a small set of notes, retrieve the best matches for a question, and build a prompt that must cite its source — or refuse.</p>
          <p>The refusal path is the part most tutorials skip. An assistant that says "I don't know" is more useful than one that invents an answer.</p>`,
        },
        {
          type: 'challenge',
          prompt: `Complete <code>ask(question)</code>: retrieve the top 2 chunks, and if the best score is below <code>0.15</code>, return <code>"I don't know."</code>. Otherwise return a string containing the best chunk's id and text. Test it on a good question and an off-topic one.`,
          starter: `import nova

NOTES = [
    {"id": "n1", "text": "The deploy window is Tuesday 14:00 UTC. Rollbacks take under 5 minutes."},
    {"id": "n2", "text": "API keys rotate every 90 days. Never commit them to git."},
    {"id": "n3", "text": "The staging database is reset every night at 02:00."},
]
index = [(n, nova.embed(n["text"])) for n in NOTES]

def retrieve(question, k=2):
    q = nova.embed(question)
    scored = [(nova.cosine(q, vec), n) for n, vec in index]
    scored.sort(reverse=True, key=lambda p: p[0])
    return scored[:k]

def ask(question: str) -> str:
    hits = retrieve(question)
    best_score, best = hits[0]
    # TODO: if best_score < 0.15 return "I don't know."
    # TODO: otherwise return f"[{best['id']}] {best['text']}"
    return "TODO"

print(ask("when can I deploy?"))
print(ask("what is the capital of France?"))`,
          checks: [
            { label: 'Answers the deploy question with a citation', type: 'stdout_contains', value: '[n1]' },
            { label: 'Refuses the off-topic question', type: 'stdout_contains', value: "I don't know" },
          ],
          hint: 'Compare best_score to 0.15. The hashed embedding gives low scores for unrelated words, so the threshold should separate the two cases. Print and tune if needed.',
        },
        {
          type: 'callout',
          variant: 'insight',
          html: `<b>Production upgrade:</b> add a reranker after retrieval, and require the answer to quote the chunk. Citation is not decoration — it is how you audit whether retrieval or generation failed.`,
        },
        {
          type: 'quiz',
          q: 'Your RAG system confidently answers a question the notes never mention. Which control was missing?',
          options: [
            'A larger model.',
            'A relevance threshold with an explicit refusal path.',
            'More chunks in the prompt.',
            'Higher temperature.',
          ],
          answer: 1,
          explain: `Yes. Without a threshold, retrieval always returns <em>something</em>, and the model dutifully answers from it. A score floor plus "I don't know" is the fix.`,
        },
        {
          type: 'feynman',
          prompt: 'Walk through your RAG pipeline from document to cited answer. Where can it fail?',
          placeholder: 'First I chunk and embed… then for a question I… and if the top score is low I…',
        },
      ],
    },
  ],
};
