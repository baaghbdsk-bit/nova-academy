/* ==========================================================================
   Real cl100k_base BPE tokenizer, loaded from the vendored tiktoken ranks.
   This is the same encoding used by GPT-4 / GPT-3.5 / text-embedding-3.
   ========================================================================== */

const RANKS_URL = '/vendor/cl100k_base.tiktoken';

const PATTERN = /'(?:[sS]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesToB64(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | ((b ?? 0) >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | ((c ?? 0) >> 6)] : '=';
    out += i + 2 < bytes.length ? B64[c & 63] : '=';
  }
  return out;
}

export function b64ToBytes(text) {
  const clean = text.replace(/=+$/, '');
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of clean) {
    const v = B64.indexOf(ch);
    if (v < 0) continue;
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

const byteB64 = Array.from({ length: 256 }, (_, i) => bytesToB64([i]));
const decoder = new TextDecoder('utf-8');

let cache = null;

export async function loadTokenizer() {
  if (cache) return cache;
  const res = await fetch(RANKS_URL);
  if (!res.ok) throw new Error(`Tokenizer data failed to load (${res.status})`);
  const text = await res.text();
  const ranks = new Map();
  let maxRank = 0;
  for (const line of text.split('\n')) {
    if (!line) continue;
    const space = line.indexOf(' ');
    if (space < 0) continue;
    const rank = Number(line.slice(space + 1));
    if (!Number.isFinite(rank)) continue;
    ranks.set(line.slice(0, space), rank);
    if (rank > maxRank) maxRank = rank;
  }
  cache = { ranks, maxRank };
  return cache;
}

function mergePiece(bytes, ranks) {
  if (bytes.length <= 1) return [bytes];
  let parts = Array.from(bytes, (b) => [b]);
  while (parts.length > 1) {
    let bestIndex = -1;
    let bestRank = Infinity;
    for (let i = 0; i < parts.length - 1; i++) {
      const merged = parts[i].concat(parts[i + 1]);
      const rank = ranks.get(bytesToB64(merged));
      if (rank !== undefined && rank < bestRank) {
        bestRank = rank;
        bestIndex = i;
      }
    }
    if (bestIndex < 0) break;
    const merged = parts[bestIndex].concat(parts[bestIndex + 1]);
    parts.splice(bestIndex, 2, merged);
  }
  return parts;
}

export function encode(text, tok) {
  const { ranks } = tok;
  const encoder = new TextEncoder();
  const tokens = [];
  const matches = String(text).matchAll(PATTERN);
  for (const match of matches) {
    const piece = match[0];
    const bytes = encoder.encode(piece);
    for (const part of mergePiece(bytes, ranks)) {
      const key = bytesToB64(part);
      const id = ranks.get(key);
      let display = decoder.decode(Uint8Array.from(part));
      let raw = false;
      if (display.includes('\uFFFD')) {
        raw = true;
        display = `\u27e8${part.map((b) => b.toString(16).padStart(2, '0')).join('')}\u27e9`;
      }
      tokens.push({ id: id ?? -1, text: display, bytes: part, raw });
    }
  }
  return {
    tokens,
    count: tokens.length,
    chars: String(text).length,
    bytes: encoder.encode(String(text)).length,
  };
}

export function visible(text) {
  return text.replaceAll(' ', '\u00b7').replaceAll('\n', '\u21b5').replaceAll('\t', '\u2192');
}

export const TOKEN_SAMPLES = [
  {
    label: 'Chat message',
    text:
      'system: You are NOVA, a concise tutor. Answer with one short paragraph.\n' +
      "user: Explain why an agent needs a stopping condition, in plain English.\n" +
      'assistant: ',
  },
  {
    label: 'Python',
    text:
      'def count_words(text: str) -> dict[str, int]:\n' +
      '    counts = {}\n' +
      '    for word in text.lower().split():\n' +
      '        counts[word] = counts.get(word, 0) + 1\n' +
      '    return counts\n',
  },
  {
    label: 'JSON tool call',
    text:
      '{"tool": "search_docs", "arguments": {"query": "tokenization", "limit": 3, "recency": "2025"}}',
  },
  {
    label: 'English prose',
    text:
      'Tokenization is the step where text becomes the small pieces a model can read. ' +
      'A token is often a word, part of a word, punctuation, or a space.',
  },
  {
    label: 'Emoji & unicode',
    text: 'Launch day 🚀 — café, naïve, 東京, and a very long identifier_without_spaces_anywhere.',
  },
];

export const TOKEN_MODELS = [
  { id: 'gpt-4o', label: 'GPT-4o', window: 128000, input: 2.5, output: 10 },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', window: 128000, input: 0.15, output: 0.6 },
  { id: 'gpt-4.1', label: 'GPT-4.1', window: 1047576, input: 2.0, output: 8.0 },
  { id: 'gpt-3.5', label: 'GPT-3.5 Turbo', window: 16385, input: 0.5, output: 1.5 },
  { id: 'embed', label: 'Embedding', window: 8191, input: 0.02, output: 0 },
];
