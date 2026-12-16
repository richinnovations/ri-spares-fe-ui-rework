// src/features/vehicle-selector/types/vehicleSelector.types.ts
//
// Wire types for apresolver's vehicle-selector cascade + per-vehicle catalog endpoints.
// These mirror the camelCase `/catalog/v1/*` contracts exactly (Epic A of the rebuild plan).

export interface SelectorMake {
  makeId: number;
  name: string;
  sortRank: number | null;
  logoUrl: string | null;
}

export interface SelectorMakesResponse {
  revision: string;
  makes: SelectorMake[];
}

export interface SelectorModel {
  bucketKey: string;
  displayName: string;
  rank: number | null;
  seriesCount: number;
  yearFrom: number | null;
  yearTo: number | null;
}

export interface SelectorModelsResponse {
  makeId: number;
  makeName: string;
  models: SelectorModel[];
}

export interface SelectorVariant {
  linkageTargetId: number;
  ktypeId: number;
  seriesId: number;
  seriesName: string;
  name: string;
  /** Plain calendar years (e.g. 1994); yearTo null = still in production. */
  yearFrom: number | null;
  yearTo: number | null;
  cc: number | null;
  powerHp: number | null;
  constructionType: string | null;
}

export interface SelectorVariantsResponse {
  makeId: number;
  bucketKey: string;
  displayName: string;
  years: number[];
  variants: SelectorVariant[];
}

/** apresolver GET /vehicles/{ltid} — snake_case (internal contract). */
export interface ResolverVehicleDetail {
  linkage_target_id: number;
  linkage_target_type: string;
  ktype_id: number;
  maker_id: number | null;
  maker_name: string | null;
  model_series_id: number | null;
  model_series_name: string | null;
  variant_display: string | null;
  /** "YYYY-MM" strings (e.g. "1994-07"); null = unknown / still in production. */
  year_from: string | null;
  year_to: string | null;
  facets: {
    fuel: string | null;
    body: string | null;
    /** e.g. "90 HP" */
    power: string | null;
    cc: number | null;
    engine_liters: number | null;
    drive: string | null;
  } | null;
  image_url: string | null;
  image_thumb_url: string | null;
}

/** apresolver GET /catalog/v1/vehicles/{ltid}/categories entry. */
export interface VehicleCategoryEntry {
  genericArticleId: number;
  name: string;
  assemblyGroupNodeId: number | null;
  groupName: string | null;
  groupSlug: string | null;
  articleCount: number;
  imageUrl: string | null;
}

export interface VehicleCategoriesResponse {
  linkageTargetId: number;
  linkageTargetType: string;
  /** 'real' = fitment-evidence backed; 'derived' = estimated tier (no TecDoc licence yet). */
  source: 'real' | 'derived';
  categories: VehicleCategoryEntry[];
}

/** The settled outcome of the cascade — everything downstream needs. */
export interface SelectedVehicle {
  linkageTargetId: number;
  ktypeId: number;
  /** Known when the vehicle came from the cascade; lets "Change" preselect the make. */
  makeId: number | null;
  makerName: string;
  modelName: string;
  variantName: string;
  yearFrom: number | null;
  yearTo: number | null;
  cc: number | null;
  powerHp: number | null;
  constructionType: string | null;
}
