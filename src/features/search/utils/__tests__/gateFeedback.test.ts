import { buildGateFeedback } from '../gateFeedback';
import type { GateDecision } from '@/lib/gate';
import type { ParseQueryResult } from '../../types/resolver.types';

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

describe('buildGateFeedback', () => {
  it('returns null when the gate has no decision (pending or down)', () => {
    expect(buildGateFeedback(null)).toBeNull();
  });

  it('returns null for the EMPTY reason', () => {
    expect(buildGateFeedback(decision({ decision: 'BLOCK', reason: 'EMPTY' }))).toBeNull();
  });

  it.each([
    ['MODEL_PRESENT', 'Vehicle recognized', 'success'],
    ['MAKE_ONLY', 'Make recognized — add a model for better results', 'info'],
    ['PART_ONLY', 'Part recognized — add a vehicle (make + model) for exact fitment', 'info'],
    ['CLASSIFIER', 'Looks like a vehicle query — searching…', 'info'],
    ['GIBBERISH', 'Provide a valid make, model or part name for better results', 'warning'],
    ['TOO_VAGUE', 'Provide a valid make, model or part name for better results', 'warning'],
  ] as const)('maps reason %s to its guidance copy and tone', (reason, guidance, tone) => {
    const fb = buildGateFeedback(decision({ reason }));
    expect(fb).toMatchObject({ guidance, tone, source: 'gate' });
  });

  it('reflects lexicon hits in the chip items, in make/model/part order', () => {
    const fb = buildGateFeedback(
      decision({ reason: 'MAKE_ONLY', scores: { lexicon: { make: true, model: false, part: false } } }),
    );
    expect(fb?.items).toEqual([
      { entity: 'make', recognized: true },
      { entity: 'model', recognized: false },
      { entity: 'part', recognized: false },
    ]);
  });

  it('upgrades to named entities + the resolver message on INCOMPLETE', () => {
    const parse: ParseQueryResult = {
      status: 'INCOMPLETE',
      message: 'Which Audi model? e.g. A4, Q5, A6…',
      missing: ['model'],
      current_state: { make: 'audi', model: null, part: null },
    };
    const fb = buildGateFeedback(
      decision({ reason: 'MAKE_ONLY', scores: { lexicon: { make: true, model: false, part: false } } }),
      parse,
    );
    expect(fb?.items[0]).toEqual({ entity: 'make', recognized: true, value: 'audi' });
    expect(fb?.items[1]).toEqual({ entity: 'model', recognized: false });
    expect(fb?.guidance).toBe('Which Audi model? e.g. A4, Q5, A6…');
    expect(fb?.source).toBe('resolver');
  });

  it('falls back to part_canonical when part is absent on INCOMPLETE', () => {
    const parse: ParseQueryResult = {
      status: 'INCOMPLETE',
      missing: ['make'],
      current_state: { part: null, part_canonical: 'brake pad' },
    };
    const fb = buildGateFeedback(decision({ reason: 'PART_ONLY' }), parse);
    expect(fb?.items[2]).toEqual({ entity: 'part', recognized: true, value: 'brake pad' });
  });

  it('keeps the gate-tier copy when INCOMPLETE has no message', () => {
    const parse: ParseQueryResult = { status: 'INCOMPLETE', missing: ['model'], current_state: { make: 'audi' } };
    const fb = buildGateFeedback(decision({ reason: 'MAKE_ONLY' }), parse);
    expect(fb?.guidance).toBe('Make recognized — add a model for better results');
    expect(fb?.source).toBe('gate');
    expect(fb?.items[0].value).toBe('audi'); // named value still applied
  });

  it('names make/model and turns success on SUCCESS', () => {
    const parse: ParseQueryResult = {
      status: 'SUCCESS',
      message: 'Vehicle resolved and validated.',
      vehicle: { maker_name: 'Audi', model_series_name: 'A4' },
    };
    const fb = buildGateFeedback(decision({ reason: 'MODEL_PRESENT' }), parse);
    expect(fb?.items[0]).toEqual({ entity: 'make', recognized: true, value: 'Audi' });
    expect(fb?.items[1]).toEqual({ entity: 'model', recognized: true, value: 'A4' });
    expect(fb?.tone).toBe('success');
    expect(fb?.source).toBe('resolver');
  });

  it('names entities on SELECT_VARIANT but keeps gate-tier guidance (the panel shows the message)', () => {
    const parse: ParseQueryResult = {
      status: 'SELECT_VARIANT',
      message: 'Which version of the Audi A4?',
      vehicle: { maker_name: 'Audi', model_series_name: 'A4' },
      candidates: [],
    };
    const fb = buildGateFeedback(decision({ reason: 'MODEL_PRESENT' }), parse);
    expect(fb?.items[0].value).toBe('Audi');
    expect(fb?.guidance).toBe('Vehicle recognized');
    expect(fb?.tone).toBe('success');
  });

  it('leaves the gate tier untouched on ERROR', () => {
    const parse: ParseQueryResult = { status: 'ERROR', message: 'boom' };
    const fb = buildGateFeedback(decision({ reason: 'MODEL_PRESENT' }), parse);
    expect(fb?.guidance).toBe('Vehicle recognized');
    expect(fb?.source).toBe('gate');
  });
});
