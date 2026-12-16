// VENDORED from apresolver/gate/web/src/decision.js — DO NOT EDIT the logic.
// The gate decision contract — exact mirror of gate/decision.py.
// Membership = lexicon (data); the classifier only judges shape/gibberish for
// the no-lexicon-hit case. Async so the same code path works with the ONNX
// session (gate.js) and a sync stub (decision.test.ts).

// Frozen filler/function-word set. Mirror: STOPWORDS in gate/decision.py.
// A query made up ENTIRELY of these (with no make/model/part) carries no search
// intent and is hard-blocked. Keep this list and the Python one identical.
export const STOPWORDS = new Set([
  "a", "am", "an", "and", "any", "anyone", "are", "be", "can", "could",
  "did", "do", "does", "for", "get", "give", "got", "had", "has", "have",
  "hello", "help", "here", "hey", "hi", "hii", "how", "i", "im", "in",
  "is", "it", "just", "know", "look", "looking", "maybe", "me", "mine",
  "my", "need", "needs", "no", "of", "ok", "okay", "on", "one", "or",
  "please", "pls", "plz", "show", "some", "someone", "thank", "thanks",
  "that", "the", "there", "these", "they", "this", "those", "to", "ty",
  "u", "ur", "us", "want", "wants", "was", "we", "were", "what", "whats",
  "when", "where", "which", "who", "why", "with", "yes", "you", "your",
  "yours",
]);
export const MIN_QUERY_CHARS = 3;

// True if every token is filler (no content word). A real query always carries
// at least one non-stopword (the make/model/part).
function allStopwords(normText) {
  const tokens = normText.split(" ").filter(Boolean);
  return tokens.length > 0 && tokens.every((t) => STOPWORDS.has(t));
}

function result(decision, reason, scores, autoCall) {
  return { decision, reason, scores, autoCall, soft: !autoCall };
}

// normText: already-normalized query.
// membership: (normText) -> {make, model, part}
// classifierProbFn: (normText) -> number | Promise<number>
export async function decide(
  normText,
  { membership, classifierProbFn, threshold, nudgeVehicleOnPart = true }
) {
  const hits = membership(normText);

  // Pure conversational filler ("do you", "where can i") carries no intent.
  // Check BEFORE the lexicon so a junk single-word "model" token (the catalog
  // has noise like "i"/"one") can't turn filler into a false PASS.
  if (allStopwords(normText)) return result("BLOCK", "TOO_VAGUE", { lexicon: hits }, false);

  if (hits.model) return result("PASS", "MODEL_PRESENT", { lexicon: hits }, true);
  if (hits.make) return result("NUDGE_MODEL", "MAKE_ONLY", { lexicon: hits }, false);
  if (hits.part) {
    return nudgeVehicleOnPart
      ? result("NUDGE_VEHICLE", "PART_ONLY", { lexicon: hits }, false)
      : result("PASS", "PART_ONLY", { lexicon: hits }, true);
  }
  // No lexicon signal. Hard-block trivially short input before we bother the
  // classifier (it would otherwise score well-formed English high).
  if (normText.length < MIN_QUERY_CHARS) return result("BLOCK", "TOO_VAGUE", { lexicon: hits }, false);

  const p = await classifierProbFn(normText);
  const scores = { lexicon: hits, pClassifier: p };
  return p >= threshold
    ? result("PASS_SOFT", "CLASSIFIER", scores, true)
    : result("BLOCK", "GIBBERISH", scores, false);
}
