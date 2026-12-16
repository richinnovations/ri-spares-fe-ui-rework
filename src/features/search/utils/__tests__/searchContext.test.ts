import { deriveCallPolicy, type CallPolicyInput } from '../searchContext';
import type { GateDecision } from '@/lib/gate';

function decision(partial: Partial<GateDecision>): GateDecision {
  return {
    decision: 'PASS',
    reason: 'MODEL_PRESENT',
    scores: { lexicon: { make: false, model: false, part: false } },
    autoCall: true,
    soft: false,
    ...partial,
  };
}

/** Baseline input; each case overrides only what its truth-table row needs. */
function input(partial: Partial<CallPolicyInput>): CallPolicyInput {
  return {
    hasValue: true,
    mode: 'SEMANTIC',
    vinValid: false,
    partLike: false,
    multiVin: false,
    decision: null,
    ...partial,
  };
}

describe('deriveCallPolicy', () => {
  it('is empty with no live call when there is no value', () => {
    expect(deriveCallPolicy(input({ hasValue: false }))).toEqual({ context: 'empty', live: null });
  });

  it('is blocked with no live call on multiple VINs, in any mode', () => {
    expect(deriveCallPolicy(input({ multiVin: true }))).toEqual({ context: 'blocked', live: null });
    expect(deriveCallPolicy(input({ multiVin: true, mode: 'VIN', vinValid: true }))).toEqual({ context: 'blocked', live: null });
  });

  it('fires resolve-by-vin on a checksum-valid VIN, regardless of mode or gate', () => {
    expect(deriveCallPolicy(input({ vinValid: true }))).toEqual({ context: 'vin', live: 'vin' });
    expect(deriveCallPolicy(input({ vinValid: true, mode: 'VIN' }))).toEqual({ context: 'vin', live: 'vin' });
    // vinValid wins even over a BLOCK decision (one-render paste race in SEMANTIC).
    expect(
      deriveCallPolicy(input({ vinValid: true, decision: decision({ decision: 'BLOCK', reason: 'GIBBERISH' }) })),
    ).toEqual({ context: 'vin', live: 'vin' });
  });

  it('VIN mode without a valid VIN stays vin context but never calls live', () => {
    expect(deriveCallPolicy(input({ mode: 'VIN' }))).toEqual({ context: 'vin', live: null });
  });

  it('PART mode fires partnumber-search WITHOUT the gate (regex-driven only)', () => {
    // The fixed bug: decision is null (gate skipped) and part lookup must still fire.
    expect(deriveCallPolicy(input({ mode: 'PART', partLike: true }))).toEqual({ context: 'part', live: 'part' });
  });

  it('PART mode with input outside the part bounds does not call live', () => {
    expect(deriveCallPolicy(input({ mode: 'PART', partLike: false }))).toEqual({ context: 'part', live: null });
  });

  it('BULK mode is file-driven — typed input maps to empty', () => {
    expect(deriveCallPolicy(input({ mode: 'BULK' }))).toEqual({ context: 'empty', live: null });
  });

  it('SEMANTIC blocks on a hard BLOCK decision', () => {
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'BLOCK', reason: 'GIBBERISH' }) })),
    ).toEqual({ context: 'blocked', live: null });
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'BLOCK', reason: 'TOO_VAGUE' }) })),
    ).toEqual({ context: 'blocked', live: null });
  });

  it('SEMANTIC routes a PART_ONLY decision to partnumber-search', () => {
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'NUDGE_VEHICLE', reason: 'PART_ONLY' }) })),
    ).toEqual({ context: 'part', live: 'part' });
  });

  it('SEMANTIC calls parse-query for PASS / PASS_SOFT / MAKE_ONLY decisions', () => {
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'PASS', reason: 'MODEL_PRESENT' }) })),
    ).toEqual({ context: 'vehicle', live: 'vehicle' });
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'PASS_SOFT', reason: 'CLASSIFIER' }) })),
    ).toEqual({ context: 'vehicle', live: 'vehicle' });
    expect(
      deriveCallPolicy(input({ decision: decision({ decision: 'NUDGE_MODEL', reason: 'MAKE_ONLY' }) })),
    ).toEqual({ context: 'vehicle', live: 'vehicle' });
  });

  it('SEMANTIC with the gate pending/down degrades to suggestions + submit-only', () => {
    expect(deriveCallPolicy(input({}))).toEqual({ context: 'vehicle', live: null });
  });
});
