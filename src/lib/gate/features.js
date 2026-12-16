// VENDORED from apresolver/gate/web/src/features.js — DO NOT EDIT the logic.
// Char-n-gram featurization — exact mirror of gate/features.py.
// Parity is enforced by gate/web/test/parity.test.ts against committed fixtures.

const FNV_OFFSET = 0x811c9dc5; // 2166136261
const FNV_PRIME = 0x01000193; //  16777619

// FNV-1a over the bytes of an ASCII string (normalized text is [a-z0-9 ^$]).
export function fnv1a32(s) {
  let h = FNV_OFFSET;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME) >>> 0; // 32-bit unsigned multiply
  }
  return h >>> 0;
}

// Per-word, boundary-padded char n-grams (n = min..max).
export function charNgrams(normText, min, max) {
  const grams = [];
  for (const word of normText.split(" ")) {
    if (!word) continue;
    const w = "^" + word + "$";
    for (let n = min; n <= max; n++) {
      if (n > w.length) continue;
      for (let i = 0; i + n <= w.length; i++) grams.push(w.slice(i, i + n));
    }
  }
  return grams;
}

// Set of hashed-and-modded indices for the n-grams of normText.
export function featureIndices(normText, ngram) {
  const { min, max, dim } = ngram;
  const set = new Set();
  for (const g of charNgrams(normText, min, max)) set.add(fnv1a32(g) % dim);
  return set;
}

// Binary presence vector (Float32Array) of length ngram.dim.
export function vectorize(normText, ngram) {
  const v = new Float32Array(ngram.dim);
  for (const idx of featureIndices(normText, ngram)) v[idx] = 1;
  return v;
}
