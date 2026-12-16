// Builds the Smart-Search validation feedback shown above the dropdown. Two tiers:
//   1. Gate tier (instant, in-browser): boolean lexicon hits + reason-mapped guidance.
//   2. Resolver tier (one /parse-query round-trip later): NAMED entities from
//      `current_state` / `vehicle` and the resolver's smart follow-up message.
// Pure function (no React) so the copy map and upgrade rules are unit-testable.

import type { GateDecision, GateReason } from '@/lib/gate';
import type { ParseQueryResult } from '../types/resolver.types';
import type { FeedbackEntity, GateFeedback, GateFeedbackItem } from '../types/dropdown.types';

const REASON_GUIDANCE: Record<GateReason, Pick<GateFeedback, 'guidance' | 'tone'> | null> = {
  MODEL_PRESENT: { guidance: 'Vehicle recognized', tone: 'success' },
  MAKE_ONLY: { guidance: 'Make recognized — add a model for better results', tone: 'info' },
  PART_ONLY: { guidance: 'Part recognized — add a vehicle (make + model) for exact fitment', tone: 'info' },
  CLASSIFIER: { guidance: 'Looks like a vehicle query — searching…', tone: 'info' },
  GIBBERISH: { guidance: 'Provide a valid make, model or part name for better results', tone: 'warning' },
  TOO_VAGUE: { guidance: 'Provide a valid make, model or part name for better results', tone: 'warning' },
  EMPTY: null, // empty input renders no strip
};

/** Attach named values; resolver knowledge outranks the boolean lexicon hit. */
function withValues(
  items: GateFeedbackItem[],
  named: Partial<Record<FeedbackEntity, string | null | undefined>>,
): GateFeedbackItem[] {
  return items.map((item) => {
    const value = named[item.entity];
    return value ? { ...item, recognized: true, value } : item;
  });
}

export function buildGateFeedback(
  decision: GateDecision | null,
  parse?: ParseQueryResult,
): GateFeedback | null {
  if (!decision) return null; // gate pending or failed to load — no strip
  const mapped = REASON_GUIDANCE[decision.reason];
  if (!mapped) return null;

  const lex = decision.scores.lexicon;
  let items: GateFeedbackItem[] = [
    { entity: 'make', recognized: lex.make },
    { entity: 'model', recognized: lex.model },
    { entity: 'part', recognized: lex.part },
  ];
  let { guidance, tone } = mapped;
  let source: GateFeedback['source'] = 'gate';

  // Named upgrade once /parse-query responds.
  if (parse?.status === 'INCOMPLETE') {
    const cs = parse.current_state;
    if (cs) items = withValues(items, { make: cs.make, model: cs.model, part: cs.part ?? cs.part_canonical });
    if (parse.message) {
      guidance = parse.message; // the resolver's smart follow-up ("Which Audi model?…")
      source = 'resolver';
    }
  } else if (parse?.status === 'SUCCESS') {
    items = withValues(items, { make: parse.vehicle.maker_name, model: parse.vehicle.model_series_name });
    guidance = parse.message ?? 'Vehicle recognized';
    tone = 'success';
    source = 'resolver';
  } else if (parse?.status === 'SELECT_VARIANT') {
    // Named values only — the candidates panel below already shows the resolver's
    // "Which version…" message, so keep the strip's guidance from the gate tier.
    items = withValues(items, { make: parse.vehicle?.maker_name, model: parse.vehicle?.model_series_name });
    tone = 'success';
    source = 'resolver';
  }
  // ERROR (and no parse yet) → gate tier stands unmodified.

  return { items, guidance, tone, source };
}
