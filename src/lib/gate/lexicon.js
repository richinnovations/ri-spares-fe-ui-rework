// VENDORED from apresolver/gate/web/src/lexicon.js — DO NOT EDIT the logic.
// Lexicon membership — longest-window n-gram scan per category, mirroring the
// resolver's longest-first matching (and gate/decision.py::membership).

export function createLexicon(lexicon) {
  const makes = new Set(lexicon.makes);
  const models = new Set(lexicon.models);
  const parts = new Set(lexicon.parts);
  const meta = lexicon.meta;

  function windowHit(tokens, maxLen, vocab) {
    const n = tokens.length;
    for (let size = Math.min(maxLen, n); size >= 1; size--) {
      for (let i = 0; i + size <= n; i++) {
        if (vocab.has(tokens.slice(i, i + size).join(" "))) return true;
      }
    }
    return false;
  }

  return {
    // normText must already be db_normalized.
    membership(normText) {
      const tokens = normText.split(" ").filter(Boolean);
      return {
        make: windowHit(tokens, meta.makeMaxLen, makes),
        model: windowHit(tokens, meta.modelMaxLen, models),
        part: windowHit(tokens, meta.partMaxLen, parts),
      };
    },
  };
}
