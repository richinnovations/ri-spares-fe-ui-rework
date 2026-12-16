// Pure converters/labels for resolver vehicle candidates, shared by the hero
// search dropdown, the refinement modal and the garage add-vehicle flow.
// Lifted verbatim from SmartDropdown.tsx / useSearchRefinement.ts — behavior
// is locked by the existing search tests.

import type { VehicleContext } from '@/features/search/types/dropdown.types';
import type { VariantCandidate, VinSuggestion } from '@/features/search/types/resolver.types';
import type { VehicleCandidate } from '@/features/search/types/searchTypes';

/** Snake_case VehicleContext for a /parse-query SELECT_VARIANT candidate. */
export function candidateContext(c: VariantCandidate): VehicleContext {
  return {
    ktype_id: c.ktype_id,
    linkage_target_id: c.linkage_target_id,
    maker_name: c.maker_name,
    model_series_name: c.model_series_name,
    variant_display: c.variant_display,
    image_url: c.image_url,
  };
}

/** "Maker Series Variant" display label for a variant candidate. */
export function candidateLabel(c: VariantCandidate): string {
  return [c.maker_name, c.model_series_name, c.variant_display].filter(Boolean).join(' ').trim();
}

/** Snake_case VehicleContext for a VIN-selector suggestion (camelCase wire shape). */
export function vinContext(s: VinSuggestion): VehicleContext {
  return {
    ktype_id: s.kTypeId,
    linkage_target_id: s.linkageTargetId,
    maker_name: s.makeName,
    model_series_name: s.modelSeriesName,
    variant_display: s.variantName ?? s.label,
    image_url: s.imageUrl,
  };
}

/** "2.0 L · Diesel · Estate · 150 HP" facet line for a backend candidate. */
export function candidateFacetLine(c: VehicleCandidate): string {
  return [c.facets.engineLiters && `${c.facets.engineLiters} L`, c.facets.fuel, c.facets.body, c.facets.power]
    .filter(Boolean)
    .join(' · ');
}

/** Year range label, e.g. "2013–2019" / "2013–" / "". */
export function candidateYearLabel(c: VehicleCandidate): string {
  if (c.yearFrom == null && c.yearTo == null) return '';
  return `${c.yearFrom ?? ''}–${c.yearTo ?? ''}`;
}

/**
 * The discriminating text a candidate contributes to the next query turn —
 * the fallback path for candidates WITHOUT TecDoc ids (id-carrying picks
 * settle via onPickVehicle instead). The refined query is always rebuilt from
 * the ORIGINAL query, never the previous refined one, so this text is added
 * at most once. Make/model stay included for cross-make candidate lists
 * (where the header make is unknown); the year range is an extra resolver
 * hint for series whose variant text alone is ambiguous.
 */
export function candidateDiscriminator(c: VehicleCandidate): string {
  return [
    c.makerName,
    c.modelSeriesName,
    c.variantDisplay,
    c.facets.engineLiters,
    candidateYearLabel(c),
  ]
    .filter(Boolean)
    .join(' ');
}
