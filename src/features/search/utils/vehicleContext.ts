// Vehicle-context plumbing for the results page. The URL `vc` param uses the
// resolver's snake_case shape (hero-search convention, also consumed by the
// product-page handoff); the search backend wants the camelCase
// Partial<VinSearchResult> shape. These helpers convert between the two and
// build the follow-up-search target for a settled "which version?" pick.

import type { VehicleCandidate, VinSearchResult } from '../types/searchTypes';
import type { VehicleContext } from '../types/dropdown.types';

/** Snake_case URL vc for a "which version?" candidate (mirrors the hero pick). */
export function candidateVehicleContext(c: VehicleCandidate): VehicleContext {
  return {
    ktype_id: c.ktypeId,
    linkage_target_id: c.linkageTargetId,
    maker_name: c.makerName ?? undefined,
    model_series_name: c.modelSeriesName ?? undefined,
    variant_display: c.variantDisplay,
  };
}

/** URI-encoded JSON, ready for the `vc` URL param. */
export function encodeVehicleContext(vc: VehicleContext): string {
  return encodeURIComponent(JSON.stringify(vc));
}

/** Decode the `vc` URL param; null on absence or malformed JSON. */
export function parseVehicleContextParam(param: string | null): VehicleContext | null {
  if (!param) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(param));
    return parsed && typeof parsed === 'object' ? (parsed as VehicleContext) : null;
  } catch {
    return null;
  }
}

const toNumericId = (v: number | string | null | undefined): number | null => {
  if (v == null) return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Convert the URL vc into the backend's camelCase vehicle context. A
 * `linkageTargetId` here makes the search service skip text resolution and
 * fetch parts for the already-settled vehicle.
 */
export function toSearchVehicleContext(
  vc: VehicleContext | null,
): Partial<VinSearchResult> | undefined {
  if (!vc) return undefined;
  const ctx: Partial<VinSearchResult> = {};
  const ktypeId = toNumericId(vc.ktype_id);
  const linkageTargetId = toNumericId(vc.linkage_target_id);
  if (ktypeId != null) ctx.ktypeId = ktypeId;
  if (linkageTargetId != null) ctx.linkageTargetId = linkageTargetId;
  if (vc.maker_name) ctx.makeName = vc.maker_name;
  if (vc.model_series_name) ctx.modelName = vc.model_series_name;
  return Object.keys(ctx).length > 0 ? ctx : undefined;
}

export interface CandidateSettleTarget {
  q: string;
  mode: string;
  st?: string;
  vc: string;
}

/**
 * Follow-up-search target for a picked candidate: q re-anchors to the
 * original query (part terms survive, no discriminator appending) and vc
 * carries the TecDoc ids so the backend settles instead of re-resolving.
 * Null when the candidate has no ids — text refinement is the only option.
 */
export function buildCandidateSettleTarget(
  candidate: VehicleCandidate,
  opts: {
    originalQuery: string;
    query: string;
    mode: string;
    sessionToken?: string | null;
  },
): CandidateSettleTarget | null {
  if (candidate.linkageTargetId == null && candidate.ktypeId == null) return null;
  return {
    q: opts.originalQuery || opts.query,
    mode: opts.mode,
    st: opts.sessionToken ?? undefined,
    vc: encodeVehicleContext(candidateVehicleContext(candidate)),
  };
}
