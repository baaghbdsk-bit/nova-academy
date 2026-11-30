/* Plain-language glossary. Every term used in the course, defined from zero. */

export const glossaryCategories = [
  { id: 'all', label: 'All terms' },
  { id: 'basics', label: 'Big picture' },
  { id: 'models', label: 'Models & tokens' },
  { id: 'prompts', label: 'Prompts & APIs' },
  { id: 'tools', label: 'Tools' },
  { id: 'memory', label: 'Memory & RAG' },
  { id: 'agency', label: 'Agents' },
  { id: 'safety', label: 'Evals & safety' },
  { id: 'shipping', label: 'Shipping' },
];

export const glossary = [
  {
    id: 'ai', term: 'AI', tag: 'basics', short: 'Systems that perform tasks we associate with human intelligence.',
    detail: 'In practice, modern AI is mostly machine learning: programs that learn patterns from examples instead of being told every rule by hand. An LLM is one kind of AI, specialised in language.',
    why: 'The word is vague. When someone says "AI", ask: what model, what data, what task, and who verifies the output?', where: 'Act 00',
  },
  {
    id: 'ml', term: 'Machine learning', tag: 'basics', short: 'Learning patterns from data rather than coding rules by hand.',
    detail: 'Instead of writing "if this, then that" for every case, you give a learning algorithm examples and it adjusts internal numbers (parameters) until its predictions match. Training is the adjustment process; inference is using the result.',
    why: 'It explains why behaviour can be surprising: nobody wrote the exact rules the model follows.', where: 'Act 00',
  },
  {
    id: 'llm', term: 'LLM (large language model)', tag: 'models', short: 'A model trained to predict text, at very large scale.',
    detail: 'Given a sequence of tokens, it produces probabilities for what comes next. Repeatedly sampling from that distribution produces an answer. Its "knowledge" is the statistical structure of its training text, not a lookup table.',
    why: 'It is the brain you rent. Everything around it — prompts, tools, memory, loop — is the harness you build.', where: 'Act 00, Act 02',
  },
  {
    id: 'parameter', term: 'Parameter / weights', tag: 'models', short: 'The learned numbers inside a model.',
    detail: 'Training adjusts billions of these numbers. They are not rules you can read; they are the compressed result of the training data. A "7B" model has about 7 billion parameters.',
    why: 'Bigger models are not automatically better for your task, and they cost more to run. Fit matters more than size.', where: 'Act 02',
  },
  {
    id: 'token', term: 'Token', tag: 'models', short: 'The unit a model reads and writes: a word piece, symbol, or space.',
    detail: 'English averages about 4 characters per token. Code and punctuation are denser. A tokenizer converts text to token IDs and back. You are billed per token and limited by a token context window.',
    why: 'Tokens are the unit of cost and memory. Almost every optimisation is a token optimisation.', where: 'Act 00, Act 02',
  },
  {
    id: 'tokenizer', term: 'Tokenizer', tag: 'models', short: 'The component that splits text into tokens.',
    detail: 'It uses a vocabulary learned during training. The same text can tokenise differently in different models, which is why you cannot swap embedding models freely.',
    why: 'It explains odd costs and why "one more word" can be more than one token.', where: 'Act 00, Act 02',
  },
  {
    id: 'context', term: 'Context', tag: 'models', short: 'All the tokens you send in one call.',
    detail: 'This includes the system prompt, user message, full chat history, retrieved documents, and tool results. The model only sees what is in this call.',
    why: 'If information is not in context, it may as well not exist.', where: 'Act 00, Act 04',
  },
  {
    id: 'context-window', term: 'Context window', tag: 'models', short: 'The maximum number of tokens a model can see at once.',
    detail: 'Text beyond the window is dropped or causes an error, depending on the provider. A large window is useful but every token in it is paid for on every call.',
    why: 'It turns "just include everything" into a design decision.', where: 'Act 04',
  },
  {
    id: 'temperature', term: 'Temperature', tag: 'models', short: 'A knob controlling how spread out the next-token probabilities are.',
    detail: 'Low temperature makes high-probability tokens dominate: stable and repeatable. High temperature flattens the distribution: more varied. It does not make the model smarter, and temperature 0 is not perfectly deterministic.',
    why: 'Use low values for extraction and code; higher values for brainstorming. Never write tests that assert an exact string.', where: 'Act 02',
  },
  {
    id: 'hallucination', term: 'Hallucination', tag: 'models', short: 'A confident, plausible, false output.',
    detail: 'The model completes a pattern; it does not check truth. It can invent citations, APIs, and numbers that look completely reasonable.',
    why: 'Never trust unverified output in code. Ground it in retrieved text and validate it in your own code.', where: 'Act 00, Act 07',
  },
  {
    id: 'grounding', term: 'Grounding', tag: 'models', short: 'Tying an answer to real, supplied evidence.',
    detail: 'You ground a model by giving it source text (retrieved documents, tool results, database rows) and asking it to answer from that. The ideal is that every claim can be traced to a source.',
    why: 'Grounding is the main defence against hallucination.', where: 'Act 04',
  },
  {
    id: 'prompt', term: 'Prompt', tag: 'prompts', short: 'The text you give a model to respond to.',
    detail: 'It can include instructions, context, examples, and the question. A good prompt is a small, testable specification: role, task, format, constraints.',
    why: 'Vague prompts produce vague, untestable behaviour.', where: 'Act 02',
  },
  {
    id: 'system-prompt', term: 'System prompt', tag: 'prompts', short: 'Durable instructions that apply to the whole conversation.',
    detail: 'It usually sits first in the message list and defines role, tone, and rules. Keep it stable and separate from the changing user request.',
    why: 'Separation makes behaviour easier to test and change without touching every request.', where: 'Act 02',
  },
  {
    id: 'message', term: 'Message', tag: 'prompts', short: 'One role-tagged dictionary in the conversation list.',
    detail: 'Roles are system, user, assistant, and tool. Each message has a role and content. The model reads the list in order and predicts the next assistant message.',
    why: 'This list is the entire interface to a chat model.', where: 'Act 00, Act 02',
  },
  {
    id: 'stateless', term: 'Stateless API', tag: 'prompts', short: 'The service keeps no memory of previous calls.',
    detail: 'Every call must contain everything the model needs. Your application stores the conversation and resends it.',
    why: 'Chat "memory" is your storage problem, not a model feature.', where: 'Act 00, Act 04',
  },
  {
    id: 'api', term: 'API', tag: 'prompts', short: 'A defined way for programs to talk to each other.',
    detail: 'Typically you send an HTTP request to an endpoint with a JSON body and get a JSON response. An SDK is a library that builds those requests for you.',
    why: 'Knowing the shape — request in, response out — makes any provider feel familiar.', where: 'Act 00, Act 01',
  },
  {
    id: 'api-key', term: 'API key', tag: 'prompts', short: 'A secret credential that identifies and bills your account.',
    detail: 'Store it in an environment variable or git-ignored .env file. Anyone holding it can spend your money. A leaked key must be rotated, not merely deleted.',
    why: 'Security and billing both start here.', where: 'Act 00, Act 01',
  },
  {
    id: 'json', term: 'JSON', tag: 'prompts', short: 'A text format for dicts and lists used by APIs.',
    detail: 'In Python, json.dumps turns data into JSON text and json.loads turns it back. Never use eval on data from an API or a model — it executes code.',
    why: 'Structured output you can validate is the difference between a demo and a reliable app.', where: 'Act 00, Act 01, Act 02',
  },
  {
    id: 'schema', term: 'Schema', tag: 'prompts', short: 'A formal description of the shape of data.',
    detail: 'JSON Schema describes which fields exist, their types, and which are required. Tool definitions use it so a model knows what arguments to produce.',
    why: 'A schema turns "hopefully valid JSON" into something you can validate.', where: 'Act 02, Act 03',
  },
  {
    id: 'structured-output', term: 'Structured output', tag: 'prompts', short: 'Forcing a model reply into a defined format.',
    detail: 'You describe the required shape, parse the reply, validate it, and retry with the specific validation error if it fails. Bound the retries.',
    why: 'Unstructured prose cannot be safely used as data in code.', where: 'Act 02',
  },
  {
    id: 'usage', term: 'Token usage', tag: 'prompts', short: 'Metadata reporting input and output token counts for a call.',
    detail: 'Providers return this with each response. Track it per run to measure cost and to enforce ceilings.',
    why: 'You cannot control a bill you do not measure.', where: 'Act 00, Act 07',
  },
  {
    id: 'tool', term: 'Tool', tag: 'tools', short: 'A function a model may ask your code to run.',
    detail: 'A tool definition has a name, a description written for the model, and a parameter schema. The implementation lives in your code. The model only emits a request — your code executes it.',
    why: 'Tools give a model hands without giving it direct access to your systems.', where: 'Act 03',
  },
  {
    id: 'tool-call', term: 'Tool call', tag: 'tools', short: 'A structured request from the model to run a tool.',
    detail: 'It contains the tool name and arguments. The model does not run anything. You validate the arguments, run your function, and append the result as a tool message.',
    why: 'Confusing who executes what is the most common beginner mistake in agent code.', where: 'Act 03',
  },
  {
    id: 'tool-result', term: 'Tool result', tag: 'tools', short: 'The output of a tool, fed back into the conversation.',
    detail: 'It is appended as a message with role "tool", paired with the assistant message that requested it. Errors should be returned as result strings so the model can recover.',
    why: 'A missing or mismatched result breaks the conversation and usually produces an API error.', where: 'Act 03',
  },
  {
    id: 'mcp', term: 'MCP', tag: 'tools', short: 'A standard protocol for discovering and using external tools and data.',
    detail: 'Think of it as USB-C for tool integrations: a common way for an app to find out what capabilities a server offers and invoke them. It does not replace function calling; it standardises how tools are exposed.',
    why: 'It reduces custom integration code when you need many tools.', where: 'Act 03',
  },
  {
    id: 'least-privilege', term: 'Least privilege', tag: 'tools', short: 'Giving each component only the permissions it truly needs.',
    detail: 'In practice: split read tools from write tools, use allow-lists, and put human approval in front of irreversible actions.',
    why: 'It bounds the damage when something goes wrong — and something will.', where: 'Act 03, Act 07',
  },
  {
    id: 'embedding', term: 'Embedding', tag: 'memory', short: 'A vector of numbers representing the meaning of a text.',
    detail: 'An embedding model maps text to a point in a high-dimensional space. Similar meanings land near each other. Similarity is not truth: a claim and its contradiction can be close.',
    why: 'Embeddings enable search by meaning instead of exact keywords.', where: 'Act 04',
  },
  {
    id: 'vector', term: 'Vector', tag: 'memory', short: 'A list of numbers; a coordinate in embedding space.',
    detail: 'Vectors have dimensions (often hundreds). The same embedding model must be used for documents and queries, or the coordinates will not be comparable.',
    why: 'Mixing models silently produces meaningless rankings.', where: 'Act 04',
  },
  {
    id: 'cosine', term: 'Cosine similarity', tag: 'memory', short: 'A similarity score based on the angle between two vectors.',
    detail: 'It is the dot product divided by the product of the vectors’ lengths. 1 means same direction, 0 means unrelated, -1 means opposite. Length is ignored, only direction matters.',
    why: 'It is the standard way to rank embedded chunks for a query.', where: 'Act 04',
  },
  {
    id: 'rag', term: 'RAG (retrieval-augmented generation)', tag: 'memory', short: 'Find relevant text first, then let the model answer using it.',
    detail: 'Chunk documents, embed them, embed the question, rank by similarity, put the best chunks into the prompt with citations, and ask the model to answer from them.',
    why: 'It adds fresh, private, verifiable knowledge without retraining.', where: 'Act 04',
  },
  {
    id: 'chunking', term: 'Chunking', tag: 'memory', short: 'Splitting documents into passage-sized pieces before embedding.',
    detail: 'Too large and the answer is diluted; too small and context is lost. A common starting point is 300–600 tokens with slight overlap, then measure.',
    why: 'Retrieval quality is usually decided here, not by the model.', where: 'Act 04',
  },
  {
    id: 'reranking', term: 'Reranking', tag: 'memory', short: 'A second, more careful scoring pass over retrieved candidates.',
    detail: 'First retrieve a broad set cheaply, then use a stronger model to score relevance precisely and keep the best few.',
    why: 'Often the single biggest jump in RAG quality once the basics work.', where: 'Act 04',
  },
  {
    id: 'memory', term: 'Memory', tag: 'memory', short: 'Any stored information your agent can bring back into context.',
    detail: 'It might be the chat history, a summary of old turns, saved facts, or retrieved documents. Each kind needs timestamps, sources, expiry, and invalidation.',
    why: 'Stale memory is worse than no memory — the agent will confidently defend an outdated fact.', where: 'Act 04',
  },
  {
    id: 'compaction', term: 'Context compaction', tag: 'memory', short: 'Summarising a nearly full conversation and continuing from the summary.',
    detail: 'Trigger it around 65–75% window usage, before the window breaks. Keep essential facts, decisions, and open tasks; drop verbatim history.',
    why: 'It lets long sessions continue without losing the thread or paying for every old token.', where: 'Act 04',
  },
  {
    id: 'agent', term: 'Agent', tag: 'agency', short: 'A loop that uses a model and tools to pursue a goal until a stop condition.',
    detail: 'It is not a new kind of program: it is a bounded loop around model calls, with tools, observations, and an explicit definition of done.',
    why: 'If the path is predictable, a plain workflow is cheaper and more testable. Build an agent only when the path must be decided at runtime.', where: 'Act 05',
  },
  {
    id: 'harness', term: 'Harness', tag: 'agency', short: 'Everything around the model: prompts, tools, memory, loop, guardrails, logs.',
    detail: 'This is the code you write. It decides what the model sees, what it can do, when it stops, and how failures are handled.',
    why: 'Most "AI failures" are harness failures, not model failures. That is good news: you can fix them.', where: 'Act 00, Act 01',
  },
  {
    id: 'loop', term: 'Agent loop', tag: 'agency', short: 'Repeat: ask model → inspect output → run tools → feed results back.',
    detail: 'Every loop needs bounds: maximum steps, a cost ceiling, a wall-clock timeout, and a done predicate. Without them it can spin forever.',
    why: 'A loop without a stop condition is a bill with no ceiling.', where: 'Act 05',
  },
  {
    id: 'react', term: 'ReAct', tag: 'agency', short: 'Reason, Act, Observe — repeated.',
    detail: 'At each step the model writes a short reasoning note, chooses an action, then receives the observation from your code. The next step is conditioned on that observation.',
    why: 'It turns a single guess into a traceable sequence of decisions.', where: 'Act 05',
  },
  {
    id: 'workflow', term: 'Workflow', tag: 'agency', short: 'A fixed, drawable sequence of steps, sometimes with model calls inside.',
    detail: 'Examples: prompt chaining, routing, parallelisation, orchestrator–workers, evaluator–optimizer. If you can sketch it as a flowchart, prefer a workflow.',
    why: 'Workflows are cheaper, faster, deterministic, and far easier to test.', where: 'Act 05',
  },
  {
    id: 'stop-condition', term: 'Stop condition / done predicate', tag: 'agency', short: 'An explicit test for "the task is finished".',
    detail: 'It might be a validated answer, a tool result meeting a criterion, or a human approval. Do not rely on the model to decide it is done.',
    why: 'Without one, agents ask each other for more work forever.', where: 'Act 05, Act 06',
  },
  {
    id: 'no-progress', term: 'No-progress detection', tag: 'agency', short: 'Spotting a loop that keeps repeating the same action.',
    detail: 'Hash (tool name, arguments) each step. A repeat, or an A-B-A-B oscillation, means stop and report instead of burning more tokens.',
    why: 'It catches the most common runaway pattern early.', where: 'Act 05',
  },
  {
    id: 'reflection', term: 'Reflection', tag: 'agency', short: 'Asking the model to critique and improve its own output.',
    detail: 'Cap it at one or two rounds and give the critic a concrete check. Beyond that, models invent problems and rewrite good work.',
    why: 'Reflection without a measurement is just expensive churn.', where: 'Act 05',
  },
  {
    id: 'multi-agent', term: 'Multi-agent system', tag: 'agency', short: 'Several agents with separate roles working on one task.',
    detail: 'Legitimate reasons to split: specialisation, parallelism, context isolation, and separate permissions. Pass distilled summaries, not full transcripts.',
    why: 'More agents means more cost and more failure modes — especially nobody owning "done".', where: 'Act 06',
  },
  {
    id: 'supervisor', term: 'Supervisor pattern', tag: 'agency', short: 'A coordinator that decides which specialist runs next.',
    detail: 'The supervisor holds the plan, routes work, and owns termination. Workers should return short, structured results.',
    why: 'It gives a multi-agent system one place where "done" is decided.', where: 'Act 06',
  },
  {
    id: 'eval', term: 'Evaluation (eval)', tag: 'safety', short: 'A test that measures whether your agent actually does the task.',
    detail: 'Outcome evals check the final answer. Process evals check steps, tool calls, cost, latency, and trajectory. Run them on every change.',
    why: 'Without evals you are guessing when a prompt or model swap makes things worse.', where: 'Act 07',
  },
  {
    id: 'golden-set', term: 'Golden set', tag: 'safety', short: 'A small collection of real tasks with known-good outcomes.',
    detail: 'Start with 8–20 cases, including refusals and edge cases, and grow it from real failures. This is your regression suite.',
    why: 'It converts "seems better" into a number you can trust.', where: 'Act 07',
  },
  {
    id: 'prompt-injection', term: 'Prompt injection', tag: 'safety', short: 'Instructions hidden in data that the agent reads.',
    detail: 'A model does not reliably separate instructions from data. Any web page, file, or tool result the agent reads can contain commands. It cannot be fully prevented.',
    why: 'Bound the blast radius: restrict tools, require approval for irreversible actions, and never let retrieved text grant authority.', where: 'Act 07',
  },
  {
    id: 'guardrail', term: 'Guardrail', tag: 'safety', short: 'A code-enforced limit on what an agent may do.',
    detail: 'Examples: read/write tool split, allow-lists, spend caps, timeouts, human approval, idempotency keys, and audit logs.',
    why: 'Guardrails live in your code, not in the prompt — prompts are suggestions, code is enforcement.', where: 'Act 07',
  },
  {
    id: 'idempotency', term: 'Idempotency', tag: 'safety', short: 'Running the same operation twice has the same effect as running it once.',
    detail: 'Use keys or checks so a retry after a timeout does not send two emails or charge twice.',
    why: 'Retries are inevitable; duplicate side effects are not acceptable.', where: 'Act 07',
  },
  {
    id: 'trace', term: 'Trace', tag: 'safety', short: 'A tree of everything that happened during one run.',
    detail: 'Each step records timing, tokens, tool arguments, results, and status. A log is a flat list; a trace shows the shape of the run.',
    why: 'When an agent fails, the trace is where you find out why.', where: 'Act 07',
  },
  {
    id: 'p95', term: 'p95 latency', tag: 'safety', short: 'The latency that 95% of runs are faster than.',
    detail: 'It exposes the slow tail that an average hides. One in twenty users feeling a long delay is a real problem.',
    why: 'Averages make agent latency look much better than it is.', where: 'Act 07',
  },
  {
    id: 'reliability', term: 'Reliability multiplication', tag: 'safety', short: 'Multi-step success is the product of each step’s success rate.',
    detail: 'If each step is 95% reliable, a 20-step run is about 0.95^20 ≈ 36%. Long horizons are a math problem, not a prompting problem.',
    why: 'Shorten chains, add checks, and design for partial failure.', where: 'Act 07',
  },
  {
    id: 'rate-limit', term: 'Rate limit', tag: 'shipping', short: 'A cap on how fast you may call an API.',
    detail: 'Retry 429 and 5xx responses with exponential backoff and jitter. Never retry 4xx errors like 401 or 400 — they will fail identically.',
    why: 'A rate limit controls speed, not spend. You still need a dollar ceiling.', where: 'Act 01, Act 07',
  },
  {
    id: 'spend-cap', term: 'Spend cap', tag: 'shipping', short: 'A hard dollar limit per run and per day.',
    detail: 'Track token usage as the run proceeds and stop when the ceiling is hit. A runaway loop can otherwise drain a monthly budget in minutes.',
    why: 'It is the last line of defence against a billing disaster.', where: 'Act 05, Act 07',
  },
  {
    id: 'streaming', term: 'Streaming', tag: 'shipping', short: 'Receiving model output in chunks as it is generated.',
    detail: 'Accumulate the chunks and commit one assistant message at the end. If you append every fragment as its own message, the history explodes.',
    why: 'It improves perceived speed without changing the underlying call.', where: 'Act 08',
  },
  {
    id: 'durable-execution', term: 'Durable execution', tag: 'shipping', short: 'Checkpointing each step so a crashed run can resume.',
    detail: 'Persist the run state and tool results after every step. On restart, skip completed steps instead of repeating side effects.',
    why: 'Long, expensive runs must survive process restarts.', where: 'Act 08',
  },
  {
    id: 'boundary', term: 'API boundary', tag: 'shipping', short: 'The edge where outside requests enter your agent service.',
    detail: 'Validate request types, set timeouts, map errors cleanly, apply rate limits, and attach a run id for tracing.',
    why: 'A messy boundary turns every problem into a debugging nightmare.', where: 'Act 08',
  },
  {
    id: 'fine-tuning', term: 'Fine-tuning', tag: 'models', short: 'Additional training on your own examples to change behaviour.',
    detail: 'It can help with style or a narrow format, but it is slower, costlier, and harder to update than prompt or retrieval changes. It does not reliably add new facts.',
    why: 'Try prompting and RAG first; fine-tune only when they hit a ceiling.', where: 'Act 07',
  },
];
