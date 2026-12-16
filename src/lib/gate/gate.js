// VENDORED from apresolver/gate/web/src/gate.js — loader glue (not parity-critical,
// but keep in sync). createGate: load the gate assets + ONNX model and expose
// decide(rawQuery).

import { createNormalizer } from "./normalize.js";
import { vectorize } from "./features.js";
import { createLexicon } from "./lexicon.js";
import { decide } from "./decision.js";

let _cache = null; // { builtRevision, gate }

// onnxruntime-web is injected, not statically imported, so bundlers never have
// to process its vendored wasm/worker glue (which breaks Next's Terser step):
//   - production:  createGate({ ort })  with  import * as ort from "onnxruntime-web"
//   - demo/CDN:    a global `ort` (window.ort) is picked up automatically
async function resolveOrt(injected) {
  if (injected) return injected;
  if (typeof globalThis !== "undefined" && globalThis.ort) return globalThis.ort;
  return import(/* webpackIgnore: true */ "onnxruntime-web");
}

/**
 * @param {object} opts
 * @param {string} opts.assetsUrl       Base URL of the FastAPI service (serves /gate-assets).
 * @param {object} [opts.ort]           onnxruntime-web module/namespace (else global/dynamic).
 * @param {string} [opts.wasmPaths]     Where ort-wasm/*.wasm are served from (else ort default).
 * @param {number} [opts.numThreads]    ort WASM threads (1 avoids COOP/COEP needs).
 * @param {boolean} [opts.nudgeVehicleOnPart]  Part-only -> NUDGE_VEHICLE (default true).
 */
export async function createGate({
  assetsUrl,
  ort: ortOpt,
  wasmPaths,
  numThreads = 1,
  nudgeVehicleOnPart = true,
} = {}) {
  const res = await fetch(`${assetsUrl}/gate-assets`);
  if (!res.ok) throw new Error(`gate-assets fetch failed: ${res.status}`);
  const assets = await res.json(); // {version, builtRevision, lexicon, meta, model_url}

  // Version cache: reuse a built gate if the shipped data hasn't changed.
  if (_cache && _cache.builtRevision === assets.builtRevision) return _cache.gate;

  const ort = await resolveOrt(ortOpt);
  if (wasmPaths) ort.env.wasm.wasmPaths = wasmPaths;
  ort.env.wasm.numThreads = numThreads;

  const lexicon = assets.lexicon;
  const ngram = lexicon.meta.ngram;
  const threshold = assets.meta.threshold;
  const inputName = assets.meta.inputName || "input";
  const probIndex = assets.meta.probIndex ?? 1;

  const modelRes = await fetch(`${assetsUrl}${assets.model_url}`);
  const modelBuf = await modelRes.arrayBuffer();
  const session = await ort.InferenceSession.create(modelBuf, {
    executionProviders: ["wasm"],
  });

  const normalize = createNormalizer(lexicon.meta);
  const lex = createLexicon(lexicon);

  async function classify(normText) {
    const v = vectorize(normText, ngram);
    const tensor = new ort.Tensor("float32", v, [1, ngram.dim]);
    const out = await session.run({ [inputName]: tensor });
    // skl2onnx (zipmap off) -> "probabilities" [1,2]; fall back to first output.
    const probs = out.probabilities ?? out[Object.keys(out)[Object.keys(out).length - 1]];
    return probs.data[probIndex];
  }

  const gate = {
    version: assets.version,
    builtRevision: assets.builtRevision,
    stale: assets.version !== assets.builtRevision, // telemetry signal
    async decide(rawQuery) {
      const normText = normalize(rawQuery);
      if (!normText) {
        return {
          decision: "BLOCK",
          reason: "EMPTY",
          scores: { lexicon: { make: false, model: false, part: false } },
          autoCall: false,
          soft: true,
        };
      }
      return decide(normText, {
        membership: lex.membership,
        classifierProbFn: classify,
        threshold,
        nudgeVehicleOnPart,
      });
    },
  };

  _cache = { builtRevision: assets.builtRevision, gate };
  return gate;
}
