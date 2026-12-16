// The discriminated state that drives the hero search dropdown. Computed by useHeroSearch
// from the gate decision + detected context + the active resolver query, and rendered by
// the SmartDropdown component.

import type {
  VariantCandidate,
  ResolvedVehicle,
  VinSuggestion,
  PartMatch,
} from './resolver.types';

/** Which backend context the current query maps to. */
export type SearchContext = 'empty' | 'vin' | 'part' | 'vehicle' | 'blocked';

export type DropdownState =
  | { kind: 'empty' }
  | { kind: 'blocked' }
  | { kind: 'loading' }
  | { kind: 'suggestions'; suggestions: string[]; loading: boolean }
  | { kind: 'vehicleCandidates'; message?: string; candidates: VariantCandidate[] }
  | { kind: 'vehicleSuccess'; message?: string; vehicle: ResolvedVehicle }
  | { kind: 'incomplete'; message?: string; missing?: string[]; candidates?: VariantCandidate[] }
  | { kind: 'vinVariants'; message?: string; suggestions: VinSuggestion[] }
  | { kind: 'part'; displayText?: string; parts: PartMatch[] };

// ── Gate validation feedback (Smart Search only) ───────────────────────────────
// Parallel to DropdownState (NOT part of the union): the feedback strip renders above
// whatever the dropdown state machine shows, so it must not multiply the variants.

export type FeedbackEntity = 'make' | 'model' | 'part';

export interface GateFeedbackItem {
  entity: FeedbackEntity;
  /** Lexicon hit (gate tier) or a named entity from the resolver (which outranks it). */
  recognized: boolean;
  /** Named value once /parse-query responds (e.g. "Audi") — absent on the gate tier. */
  value?: string;
}

export interface GateFeedback {
  /** Always [make, model, part], in that order. */
  items: GateFeedbackItem[];
  /** Guidance copy: reason-mapped (gate tier) or the resolver's smart follow-up message. */
  guidance: string;
  tone: 'success' | 'info' | 'warning';
  /** Which tier produced the guidance — useful for styling and tests. */
  source: 'gate' | 'resolver';
}

/** A vehicle context payload handed to the results page via the `vc` URL param. */
export interface VehicleContext {
  ktype_id?: number | string | null;
  linkage_target_id?: number | string | null;
  maker_name?: string;
  model_series_name?: string;
  variant_display?: string;
  /** Self-hosted vehicle image carried along so the results page can show it. */
  image_url?: string | null;
}
