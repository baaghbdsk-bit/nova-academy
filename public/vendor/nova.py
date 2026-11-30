
"""nova — a tiny offline stand-in for an LLM + embeddings.
Deterministic on purpose, so exercises give the same result every time.
Swap in a real API later; the shape of the calls is the same.
"""
from __future__ import annotations
import hashlib
import json
import math
import re
from dataclasses import dataclass, field

__all__ = ["chat", "complete", "embed", "cosine", "Message", "Response", "ToolCall"]

_WORDS = re.compile(r"[a-z0-9']+")

_STOP = set("""a an the is are was were be been being of to in on for with at by from and
or but if then than that this these those i you he she it we they my your our their me us
them do does did how what when where why who which can could should would will just very so
not no yes about into over under""".split())

# A tiny synonym map so the offline model behaves like a semantic model for the
# examples in this course. A real embedding model learns these relationships.
_SYN = {
    "return": "refund", "returns": "refund", "returned": "refund",
    "refund": "refund", "refunds": "refund", "send": "refund", "back": "refund",
    "deploy": "deploy", "deployment": "deploy", "deploys": "deploy",
    "release": "deploy", "ship": "deploy", "rollback": "deploy",
    "key": "key", "keys": "key", "credential": "key", "credentials": "key",
    "rotate": "rotate", "rotation": "rotate",
    "database": "database", "db": "database", "reset": "reset", "staging": "staging",
    "shipping": "shipping", "shipment": "shipping", "delivery": "shipping",
    "deliver": "shipping", "arrive": "shipping",
    "support": "support", "help": "support", "contact": "support",
    "cost": "price", "costs": "price", "price": "price", "pricing": "price",
    "dollar": "price", "dollars": "price",
    "limit": "limit", "limits": "limit", "requests": "request", "request": "request",
    "free": "free", "plan": "plan", "pro": "pro",
}

def _tokens(text: str):
    out = []
    for tok in _WORDS.findall((text or "").lower()):
        if tok in _STOP:
            continue
        tok = _SYN.get(tok, tok)
        if len(tok) > 3 and tok.endswith("s"):
            tok = tok[:-1]
        out.append(tok)
    return out


@dataclass
class ToolCall:
    name: str
    arguments: dict
    id: str = "call_1"

@dataclass
class Message:
    role: str
    content: str

@dataclass
class Response:
    content: str
    tool_calls: list = field(default_factory=list)
    usage: dict = field(default_factory=lambda: {"input_tokens": 0, "output_tokens": 0})
    def __str__(self):
        return self.content

_CANNED = {
    "hello": "Hey! I'm NOVA, your offline practice model. I only know a few tricks, but the plumbing is real.",
    "capital": "The capital of France is Paris.",
    "weather": "I can't see live weather without a tool. Give me a get_weather(city) tool and I'll call it.",
    "math": "I'm unreliable at arithmetic. A calculator tool is the honest answer.",
    "json": '{"status": "ok", "answer": 42}',
    "plan": "1) Understand the task. 2) Pick a tool. 3) Observe the result. 4) Repeat or answer.",
}

def complete(prompt: str, temperature: float = 0.7, system: str | None = None) -> str:
    """Return a short canned reply chosen by keyword. Deterministic."""
    text = (prompt or "").lower()
    for key, reply in _CANNED.items():
        if key in text:
            return reply
    if system and "json" in system.lower():
        return '{"ok": true, "echo": ' + json.dumps(prompt[:60]) + '}'
    return f"[offline-nova] You said: {prompt.strip()[:120]!r}. Add a real API key to get a live model."

def chat(messages, tools=None, temperature: float = 0.7) -> Response:
    """Very small mock of a chat completion.

    If tools are supplied AND the last user message mentions a tool name,
    return a ToolCall so learners can practise the tool loop.
    """
    msgs = []
    for m in messages or []:
        if isinstance(m, dict):
            msgs.append(Message(m.get("role", "user"), m.get("content", "")))
        else:
            msgs.append(Message(getattr(m, "role", "user"), getattr(m, "content", "")))
    last = next((m for m in reversed(msgs) if m.role == "user"), Message("user", ""))
    text = last.content.lower()
    tool_results = [m for m in msgs if m.role == "tool"]

    if tools and not tool_results:
        names = []
        for t in tools:
            if isinstance(t, dict):
                names.append(t.get("name") or t.get("function", {}).get("name", ""))
            else:
                names.append(getattr(t, "name", ""))
        for name in names:
            if name and name.lower().replace("_", " ") in text.replace("_", " "):
                args = {}
                nums = re.findall(r"-?\d+(?:\.\d+)?", text)
                if nums:
                    args["a"], args["b"] = float(nums[0]), float(nums[-1]) if len(nums) > 1 else 0.0
                city = re.search(r"(?:in|for|at)\s+([a-z][a-z\s]{1,20})", text)
                if city:
                    args["city"] = city.group(1).strip().title()
                return Response(
                    content="",
                    tool_calls=[ToolCall(name=name, arguments=args)],
                    usage={"input_tokens": len(text.split()), "output_tokens": 0},
                )

    if tool_results:
        result = tool_results[-1].content
        reply = f"Using the tool result, the answer is: {result}"
    else:
        reply = complete(last.content, temperature=temperature)
    return Response(content=reply, usage={"input_tokens": len(text.split()), "output_tokens": len(reply.split())})

def embed(text: str, dim: int = 256) -> list[float]:
    """Hash-based bag-of-words embedding with stopword removal + a tiny synonym
    map. Similar text -> similar vector. Deterministic, dependency-free."""
    vec = [0.0] * dim
    for tok in _tokens(text or ""):
        h = int(hashlib.md5(tok.encode()).hexdigest(), 16)
        idx = h % dim
        sign = 1.0 if (h >> 8) % 2 == 0 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]

def cosine(a, b) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)
