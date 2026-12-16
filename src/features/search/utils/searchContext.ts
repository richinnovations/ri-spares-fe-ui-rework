// Pure call-policy logic for the hero search. Mode-first routing: the effective search
// mode (auto-detected or user-pinned) decides which backend a query maps to, and the
// in-browser ONNX gate refines the decision ONLY in SEMANTIC (Smart Search) mode —
// VIN and PART modes are regex-driven and never consult the gate. Kept pure (no React)
// so the whole truth table is unit-testable in isolation.

import type { GateDecision } from '@/lib/gate';
import type { SearchModeId } from '@/features/shared/config/searchModes';
import type { SearchContext } from '../types/dropdown.types';

/** Which live resolver call (if any) the current query should fire. */
export type LiveCall = 'vin' | 'part' | 'vehicle' | null;

export interface CallPolicyInput {
  hasValue: boolean;
  /** Effective mode from useHeroSearch (reflects auto-detection AND user pinning). */
  mode: SearchModeId;
  /** Deterministic regex + checksum VIN validation — wins over everything. */
  vinValid: boolean;
  /** Loose envelope (isPartNumberLike) OR strict token match (hasPartNumberToken). */
  partLike: boolean;
  /** detected === 'INVALID_MULTIPLE_VIN' — never auto-switches mode, so guard here. */
  multiVin: boolean;
  /** Gate decision; callers must pass null outside SEMANTIC (the gate doesn't run there). */
  decision: GateDecision | null;
}

export interface CallPolicy {
  context: SearchContext;
  live: LiveCall;
}

/**
 * The hero-search call policy, one row per state:
 *
 * | hasValue | mode     | vinValid | partLike | multiVin | decision           | context | live    |
 * |----------|----------|----------|----------|----------|--------------------|---------|---------|
 * | false    | any      | —        | —        | —        | —                  | empty   | null    |
 * | true     | any      | —        | —        | true     | —                  | blocked | null    |
 * | true     | any      | true     | —        | false    | —                  | vin     | vin     |
 * | true     | VIN      | false    | —        | false    | —                  | vin     | null    |
 * | true     | PART     | —        | true     | false    | —                  | part    | part    |
 * | true     | PART     | —        | false    | false    | —                  | part    | null    |
 * | true     | BULK     | —        | —        | false    | —                  | empty   | null    |
 * | true     | SEMANTIC | false    | —        | false    | BLOCK              | blocked | null    |
 * | true     | SEMANTIC | false    | —        | false    | reason PART_ONLY   | part    | part    |
 * | true     | SEMANTIC | false    | —        | false    | other non-BLOCK    | vehicle | vehicle |
 * | true     | SEMANTIC | false    | —        | false    | null (gate down)   | vehicle | null    |
 */
export function deriveCallPolicy(i: CallPolicyInput): CallPolicy {
  if (!i.hasValue) return { context: 'empty', live: null };
  if (i.multiVin) return { context: 'blocked', live: null };
  // A valid VIN is deterministic (regex + checksum), gate- and mode-independent. Also
  // covers the one-render race where a pasted VIN is seen before the mode flips to VIN.
  if (i.vinValid) return { context: 'vin', live: 'vin' };
  if (i.mode === 'VIN') return { context: 'vin', live: null }; // live only on a checksum-valid VIN
  if (i.mode === 'PART') return { context: 'part', live: i.partLike ? 'part' : null };
  if (i.mode === 'BULK') return { context: 'empty', live: null }; // bulk is file-driven, not typed
  // SEMANTIC — gate-driven.
  if (i.decision) {
    if (i.decision.decision === 'BLOCK') return { context: 'blocked', live: null }; // gibberish / too-vague
    if (i.decision.reason === 'PART_ONLY') return { context: 'part', live: 'part' };
    return { context: 'vehicle', live: 'vehicle' }; // PASS / PASS_SOFT / MAKE_ONLY
  }
  // Gate pending or failed to load — degrade to text suggestions + submit-only.
  return { context: 'vehicle', live: null };
}
