// Fastest Top-10 Word Frequency Sprint in Node.
// Reads the single .in file from the input dir, counts lowercase a-z words
// with a custom open-addressing hash table keyed on byte spans of the input
// buffer (exact byte comparison on every probe, so hash collisions and
// words like "constructor" are counted correctly), then writes the ten
// most frequent words, count descending, word ascending on ties.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let buf;
let outPath = null;
try {
  const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
  if (name) {
    buf = readFileSync(inDir + '/' + name);
    outPath = outDir + '/' + name.slice(0, -3) + '.out';
  }
} catch {}
if (!buf) buf = readFileSync(0); // sample-check fallback: stdin

const n = buf.length;

// Hash table over word spans: parallel typed arrays, linear probing.
// Initial capacity scaled to the input size (benchmarked: avoids most
// rehashes on many-distinct-word tests without oversizing small ones).
let cap = 1 << 14;
while (cap < n / 16 && cap < 1 << 18) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let hashes = new Int32Array(cap);
let distinct = 0;

function grow() {
  const oldStarts = starts, oldLens = lens, oldCounts = counts, oldHashes = hashes;
  cap <<= 1;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  hashes = new Int32Array(cap);
  for (let i = 0; i < oldStarts.length; i++) {
    const s = oldStarts[i];
    if (s === -1) continue;
    let idx = oldHashes[i] & mask;
    while (starts[idx] !== -1) idx = (idx + 1) & mask;
    starts[idx] = s;
    lens[idx] = oldLens[i];
    counts[idx] = oldCounts[i];
    hashes[idx] = oldHashes[i];
  }
}

let i = 0;
while (i < n) {
  const c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const s = i;
  let h = 0;
  while (i < n) {
    const b = buf[i];
    if (b < 97 || b > 122) break;
    h = (Math.imul(h, 31) + b) | 0;
    i++;
  }
  const len = i - s;
  let idx = h & mask;
  for (;;) {
    const st = starts[idx];
    if (st === -1) {
      starts[idx] = s;
      lens[idx] = len;
      counts[idx] = 1;
      hashes[idx] = h;
      if (++distinct > cap * 0.7) grow();
      break;
    }
    if (hashes[idx] === h && lens[idx] === len) {
      let same = true;
      for (let k = 0; k < len; k++) {
        if (buf[st + k] !== buf[s + k]) { same = false; break; }
      }
      if (same) { counts[idx]++; break; }
    }
    idx = (idx + 1) & mask;
  }
}

// Keep the best ten: count descending, then word ascending (byte order).
function wordLess(aStart, aLen, bStart, bLen) {
  const m = aLen < bLen ? aLen : bLen;
  for (let k = 0; k < m; k++) {
    const d = buf[aStart + k] - buf[bStart + k];
    if (d !== 0) return d < 0;
  }
  return aLen < bLen;
}

const top = []; // entries [count, start, len], kept sorted best-first
for (let idx = 0; idx < cap; idx++) {
  const s = starts[idx];
  if (s === -1) continue;
  const cnt = counts[idx];
  const len = lens[idx];
  if (top.length === 10) {
    const worst = top[9];
    if (cnt < worst[0]) continue;
    if (cnt === worst[0] && !wordLess(s, len, worst[1], worst[2])) continue;
  }
  let pos = top.length;
  while (pos > 0) {
    const e = top[pos - 1];
    if (e[0] > cnt) break;
    if (e[0] === cnt && wordLess(e[1], e[2], s, len)) break;
    pos--;
  }
  top.splice(pos, 0, [cnt, s, len]);
  if (top.length > 10) top.length = 10;
}

let out = '';
for (const [cnt, s, len] of top) {
  out += buf.toString('latin1', s, s + len) + ' ' + cnt + '\n';
}
if (outPath) writeFileSync(outPath, out);
else process.stdout.write(out);
