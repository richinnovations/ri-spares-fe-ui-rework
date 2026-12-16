// Type declarations for the vendored gate glue (index.js). The runtime is plain
// JS (byte-parity with apresolver); these types give the app full type-safety.

export type GateDecisionKind =
  | 'PASS'
  | 'PASS_SOFT'
  | 'NUDGE_MODEL'
  | 'NUDGE_VEHICLE'
  | 'BLOCK';

export type GateReason =
  | 'MODEL_PRESENT'
  | 'CLASSIFIER'
  | 'MAKE_ONLY'
  | 'PART_ONLY'
  | 'GIBBERISH'
  | 'TOO_VAGUE'
  | 'EMPTY';

export interface LexiconHits {
  make: boolean;
  model: boolean;
  part: boolean;
}

export interface GateScores {
  lexicon: LexiconHits;
  /** P(relevant) from the classifier — present only on the no-lexicon-hit branch. */
  pClassifier?: number;
}

export interface GateDecision {
  decision: GateDecisionKind;
  reason: GateReason;
  scores: GateScores;
  /** True when the query is worth firing the resolver automatically (PASS / PASS_SOFT). */
  autoCall: boolean;
  soft: boolean;
}

/** Loaded gate instance — holds the ONNX session + lexicon; `decide` is the hot path. */
export interface Gate {
  version: string;
  builtRevision: string;
  stale: boolean;
  decide(rawQuery: string): Promise<GateDecision>;
}

export interface CreateGateOptions {
  /** Base URL of the apresolver FastAPI service (serves /gate-assets). */
  assetsUrl: string;
  /** Injected onnxruntime-web module/namespace. */
  ort?: unknown;
  /** Where ort-wasm/*.wasm are served from (e.g. "/ort/"). */
  wasmPaths?: string;
  /** ORT WASM thread count (1 avoids COOP/COEP header requirements). */
  numThreads?: number;
  /** Part-only query -> NUDGE_VEHICLE (default true). */
  nudgeVehicleOnPart?: boolean;
}

export function createGate(opts: CreateGateOptions): Promise<Gate>;

export function dbNormalize(s: string): string;
export function createNormalizer(meta: unknown): (raw: string) => string;
