// Response shapes from apresolver. Only the fields the search dropdown consumes are typed.
// NOTE the casing split: /parse-query returns snake_case dicts (built by the resolver's
// state machine); the mock Pipeline endpoints return camelCase (external contract).

// ── POST /parse-query — snake_case, four discriminated shapes on `status` ──────

export interface ResolvedVehicle {
  maker_name?: string;
  model_series_name?: string;
  variant_display?: string;
  /** The model year the user typed, echoed back (null when none). */
  year?: number | null;
  /** Production window of the resolved variant (YYYY ints). */
  year_from?: number | null;
  year_to?: number | null;
  linkage_target_id?: number | string | null;
  linkage_target_type?: string;
  ktype_id?: number | string | null;
  /** Self-hosted vehicle image (apresolver /static/images; null when uncovered). */
  image_url?: string | null;
  image_thumb_url?: string | null;
  /** Category image for the extracted part slot, when present. */
  part_image_url?: string | null;
}

export interface VariantCandidate {
  variant_display?: string;
  ktype_id?: number | string | null;
  linkage_target_id?: number | string | null;
  linkage_target_type?: string;
  maker_name?: string;
  model_series_name?: string;
  /** Thumb-sized self-hosted vehicle image for the dropdown row (null when uncovered). */
  image_url?: string | null;
}

export interface ParseQuerySuccess {
  status: 'SUCCESS';
  message?: string;
  normalized_query?: string;
  vehicle: ResolvedVehicle;
}

export interface ParseQuerySelectVariant {
  status: 'SELECT_VARIANT';
  message?: string;
  normalized_query?: string;
  vehicle?: Pick<ResolvedVehicle, 'maker_name' | 'model_series_name'>;
  candidate_count?: number;
  candidates: VariantCandidate[];
  refine_hint?: string;
}

/** Entities the resolver extracted so far (snake_case Slots dict from the state machine). */
export interface ParseQueryCurrentState {
  make?: string | null;
  model?: string | null;
  year?: string | number | null;
  part?: string | null;
  part_canonical?: string | null;
  generic_article_description?: string | null;
}

export interface ParseQueryIncomplete {
  status: 'INCOMPLETE';
  message?: string;
  missing: string[];
  current_state?: ParseQueryCurrentState;
  candidates?: VariantCandidate[];
}

export interface ParseQueryError {
  status: 'ERROR';
  reason?: string;
  message?: string;
  current_state?: ParseQueryCurrentState;
  /** YEAR_OUT_OF_RANGE carries the real production window. */
  suggestions?: { year_from?: number | null; year_to?: number | null };
  candidates?: VariantCandidate[];
}

export type ParseQueryResult =
  | ParseQuerySuccess
  | ParseQuerySelectVariant
  | ParseQueryIncomplete
  | ParseQueryError;

// ── POST /pipeline/v1/ui/vehicles/resolve-by-vin — camelCase ──────────────────

export interface VinSuggestion {
  candidateId?: string;
  label: string;
  rawLabel?: string;
  kTypeId?: number | null;
  linkageTargetId?: number | null;
  linkageTargetType?: string;
  makeId?: number;
  makeName?: string;
  modelSeriesId?: number;
  modelSeriesName?: string;
  variantName?: string;
  yearFrom?: number | null;
  yearTo?: number | null;
  /** Self-hosted vehicle image attached by apresolver (null when uncovered). */
  imageUrl?: string | null;
  imageThumbUrl?: string | null;
}

export interface VehicleSelectorResponse {
  status?: string;
  responseType?: string;
  result?: {
    resolution?: { status?: string; message?: string };
    suggestions?: VinSuggestion[];
    guidance?: { nextStep?: string };
  };
}

// ── POST /pipeline/v1/ui/partnumber-search — camelCase ────────────────────────

export interface PartMatch {
  legacyArticleId?: number | string;
  partNumber?: string;
  brandName?: string;
  partName?: string;
  genericArticleId?: number | string;
  assemblyGroupName?: string;
}

export interface PartSearchEnrichmentResponse {
  status?: string;
  type?: string;
  searched?: { status?: 'identified' | 'not_identified'; displayText?: string };
  parts?: PartMatch[];
}
