// VENDORED from apresolver/gate/web/src/index.js.
// Public API for the gate glue. Lift this module into the host app.
export { createGate } from "./gate.js";
export { createNormalizer, dbNormalize } from "./normalize.js";
export { createLexicon } from "./lexicon.js";
export { fnv1a32, charNgrams, featureIndices, vectorize } from "./features.js";
export { decide } from "./decision.js";
