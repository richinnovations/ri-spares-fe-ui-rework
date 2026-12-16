// VENDORED from apresolver/gate/web/src/normalize.js — DO NOT EDIT the logic.
// Byte-parity with apresolver/normalize.py + gazetteer.py is a contract; changing
// the regexes/hashing here silently breaks gate decisions vs the trained model.
//
// Text normalization — exact mirror of apresolver/normalize.py (Normalizer)
// followed by apresolver/gazetteer.py (db_normalize). Driven by the lexicon
// meta (nicknames + apostropheYearRule) so it stays in sync with the catalog.

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Mirror of ascii_fold + db_normalize: NFKD, strip combining marks, lowercase,
// non-alphanumeric runs -> single space, trim.
export function dbNormalize(s) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Returns normalize(raw) -> db_normalized string (the runtime text pipeline).
export function createNormalizer(meta) {
  const nicks = meta.nicknames || {};
  const keys = Object.keys(nicks).sort((a, b) => b.length - a.length);
  const nickRe = keys.length
    ? new RegExp("\\b(" + keys.map(escapeRe).join("|") + ")\\b", "gi")
    : null;
  const rule = meta.apostropheYearRule || { pivot: 49, below: 2000, above: 1900 };

  // Apostrophe-year. Lookbehind (Node 18+/modern browsers); Safari <16.4 lacks
  // it, so fall back to a capture-group variant that re-emits the leading char.
  let aposReplace;
  try {
    const re = new RegExp("(?<!\\d)'(\\d{2})(?!\\d)", "g");
    aposReplace = (text) =>
      text.replace(re, (_m, d) => expandYear(d, rule));
  } catch {
    const re = new RegExp("(^|[^\\d])'(\\d{2})(?!\\d)", "g");
    aposReplace = (text) =>
      text.replace(re, (_m, lead, d) => lead + expandYear(d, rule));
  }

  return function normalize(raw) {
    let text = raw;
    // 1) curly/smart quotes -> straight
    text = text.replace(/[‘’]/g, "'");
    // 2) apostrophe-year: '18 -> 2018
    text = aposReplace(text);
    // 3) make-nickname expansion (single left-to-right pass over the original)
    if (nickRe) text = text.replace(nickRe, (m) => nicks[m.toLowerCase()]);
    // 3b) collapse consecutive duplicate words (case-insensitive)
    const words = text.split(/\s+/).filter(Boolean);
    const deduped = [];
    for (const w of words) {
      if (deduped.length && deduped[deduped.length - 1].toLowerCase() === w.toLowerCase())
        continue;
      deduped.push(w);
    }
    text = deduped.join(" ");
    // 4) db_normalize (also collapses any remaining whitespace/punctuation)
    return dbNormalize(text);
  };
}

function expandYear(twoDigit, rule) {
  const n = parseInt(twoDigit, 10);
  return String(n <= rule.pivot ? rule.below + n : rule.above + n);
}
