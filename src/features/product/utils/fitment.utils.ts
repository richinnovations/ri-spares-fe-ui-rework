// Pure fitment matching: resolved vehicle candidates vs. the product's
// compatibility list. No I/O — the resolver hooks feed candidates in.

import type {
    ParseQueryResult,
    VehicleSelectorResponse,
} from '@/features/search/types/resolver.types';
import type {
    CompatibilityEntry,
    FitmentCandidate,
    FitmentVehicleRef,
    FitmentVerdict,
    ServerFitmentVerdict,
    VehicleContext,
} from '../types/product.types';

const norm = (s: string | undefined | null): string => (s ?? '').trim().toLowerCase();

/** Substring-tolerant name match ("Toyota" vs "Toyota Motor"). */
const namesMatch = (a: string, b: string): boolean =>
    !!a && !!b && (a.includes(b) || b.includes(a));

const toYear = (v: string | number | null | undefined): number | null => {
    const n = typeof v === 'string' ? parseInt(v, 10) : v ?? null;
    return n != null && !Number.isNaN(n) ? n : null;
};

const candidateLabel = (c: FitmentCandidate): string =>
    c.label ?? [c.make, c.model].filter(Boolean).join(' ');

// ─── Candidate builders ───────────────────────────────────────────────────────

/** Free-text resolver result → candidates (+ message for unresolvable states). */
export function candidatesFromParseResult(
    result: ParseQueryResult,
): { candidates: FitmentCandidate[]; message?: string } {
    if (result.status === 'SUCCESS') {
        const v = result.vehicle;
        return {
            candidates: [{
                make: v.maker_name,
                model: v.model_series_name,
                label: v.variant_display ?? [v.maker_name, v.model_series_name].filter(Boolean).join(' '),
            }],
        };
    }
    if (result.status === 'SELECT_VARIANT') {
        // Ambiguous variant is still checkable on make+model — any candidate may fit.
        const fromCandidates = result.candidates.map((c) => ({
            make: c.maker_name ?? result.vehicle?.maker_name,
            model: c.model_series_name ?? result.vehicle?.model_series_name,
            label: c.variant_display,
        }));
        const fallback = result.vehicle
            ? [{ make: result.vehicle.maker_name, model: result.vehicle.model_series_name }]
            : [];
        return { candidates: fromCandidates.length ? fromCandidates : fallback };
    }
    return { candidates: [], message: result.message };
}

/** VIN resolver response → one candidate per suggestion. */
export function candidatesFromVinResponse(
    response: VehicleSelectorResponse,
): { candidates: FitmentCandidate[]; message?: string } {
    const suggestions = response.result?.suggestions ?? [];
    return {
        candidates: suggestions.map((s) => ({
            make: s.makeName,
            model: s.modelSeriesName,
            yearFrom: s.yearFrom ?? undefined,
            yearTo: s.yearTo ?? undefined,
            label: s.label,
        })),
        message: response.result?.resolution?.message,
    };
}

/** Vehicle context handed off from a vehicle-scoped search. */
export function candidateFromVehicleContext(vc: VehicleContext): FitmentCandidate {
    const year = toYear(vc.yearFrom);
    return {
        make: vc.makeName,
        model: vc.modelName,
        yearFrom: year ?? undefined,
        label: [vc.makeName, vc.modelName, year].filter(Boolean).join(' ') || vc.vin,
    };
}

// ─── Canonical vehicle refs (pipeline check-compatibility) ───────────────────

const toId = (v: string | number | null | undefined): number | undefined => {
    const n = typeof v === 'string' ? Number(v) : v ?? undefined;
    return n != null && Number.isFinite(n) ? n : undefined;
};

const joinLabel = (...parts: Array<string | null | undefined>): string =>
    parts.filter(Boolean).join(' ');

/** SUCCESS → the resolved vehicle's ids; SELECT_VARIANT → the first
 *  id-carrying candidate with a "closest of N" note; otherwise null (the
 *  fuzzy matcher keeps ownership). */
export function vehicleRefFromParseResult(result: ParseQueryResult): FitmentVehicleRef | null {
    if (result.status === 'SUCCESS') {
        const v = result.vehicle;
        const linkageTargetId = toId(v.linkage_target_id);
        const kTypeId = toId(v.ktype_id);
        if (linkageTargetId == null && kTypeId == null) return null;
        return {
            linkageTargetId: linkageTargetId ?? kTypeId,
            kTypeId: kTypeId ?? linkageTargetId,
            linkageTargetType: v.linkage_target_type ?? 'P',
            label: joinLabel(v.maker_name, v.model_series_name, v.variant_display),
        };
    }
    if (result.status === 'SELECT_VARIANT') {
        const first = result.candidates.find((c) => toId(c.linkage_target_id) != null);
        if (!first) return null;
        const make = first.maker_name ?? result.vehicle?.maker_name;
        const model = first.model_series_name ?? result.vehicle?.model_series_name;
        return {
            linkageTargetId: toId(first.linkage_target_id),
            kTypeId: toId(first.ktype_id),
            linkageTargetType: first.linkage_target_type ?? 'P',
            label: joinLabel(make, model, first.variant_display),
            note: `closest of ${result.candidates.length} matching variants`,
        };
    }
    return null;
}

/** First VIN suggestion carrying canonical ids (the seeded decode yields one
 *  vehicle per VIN; multi-suggestion picking is a follow-up). */
export function vehicleRefFromVinResponse(response: VehicleSelectorResponse): FitmentVehicleRef | null {
    const first = (response.result?.suggestions ?? []).find(
        (s) => toId(s.linkageTargetId) != null || toId(s.kTypeId) != null,
    );
    if (!first) return null;
    return {
        linkageTargetId: toId(first.linkageTargetId) ?? toId(first.kTypeId),
        kTypeId: toId(first.kTypeId) ?? toId(first.linkageTargetId),
        linkageTargetType: first.linkageTargetType ?? 'P',
        label: first.label,
    };
}

/** Handed-off vehicle context — a ref only when it carries canonical ids. */
export function vehicleRefFromVehicleContext(vc: VehicleContext | null): FitmentVehicleRef | null {
    if (!vc || (vc.linkageTargetId == null && vc.kTypeId == null)) return null;
    return {
        linkageTargetId: vc.linkageTargetId ?? vc.kTypeId,
        kTypeId: vc.kTypeId,
        linkageTargetType: vc.linkageTargetType ?? 'P',
        label: joinLabel(vc.makeName, vc.modelName) || vc.vin,
    };
}

/** Server verdict → the FE verdict shape; null when the server degraded
 *  (`fitmentAvailable:false`) so the caller falls back to the fuzzy matcher. */
export function verdictFromServer(
    data: ServerFitmentVerdict,
    fallbackLabel: string,
): FitmentVerdict | null {
    if (!data.fitmentAvailable || !data.verdict) return null;
    const v = data.verdict;
    const vehicleLabel = v.vehicle
        ? joinLabel(v.vehicle.makeName, v.vehicle.modelName, v.vehicle.variantName) || fallbackLabel
        : fallbackLabel;
    const shared = { vehicleLabel, confidence: v.confidence, source: 'pipeline' as const };
    switch (v.status) {
        case 'compatible':
            return { status: 'fits', message: undefined, ...shared };
        case 'probable':
            return { status: 'fits', message: v.message ?? undefined, ...shared };
        case 'not_compatible':
            return { status: 'noFit', message: undefined, ...shared };
        default:
            return { status: 'unknown', message: v.message ?? undefined, ...shared };
    }
}

// ─── Matching ─────────────────────────────────────────────────────────────────

function candidateMatchesEntry(candidate: FitmentCandidate, entry: CompatibilityEntry): boolean {
    // Make is mandatory on the candidate side.
    const candidateMake = norm(candidate.make);
    if (!candidateMake) return false;
    const entryMake = norm(entry.manufacturerName ?? entry.brand);
    if (!entryMake || !namesMatch(candidateMake, entryMake)) return false;

    // Model only constrains when both sides have one.
    const candidateModel = norm(candidate.model);
    const entryModel = norm(entry.modelName ?? entry.model);
    if (candidateModel && entryModel && !namesMatch(candidateModel, entryModel)) return false;

    // Year range only constrains when both sides have years.
    const entryStart = toYear(entry.yearStart);
    const entryEnd = toYear(entry.yearEnd) ?? entryStart;
    const candStart = candidate.yearFrom ?? candidate.yearTo ?? null;
    const candEnd = candidate.yearTo ?? candidate.yearFrom ?? null;
    if (entryStart != null && candStart != null && candEnd != null) {
        if (candEnd < entryStart || (entryEnd != null && candStart > entryEnd)) return false;
    }

    return true;
}

/**
 * Verdict for a set of resolved candidates against the product's compatibility
 * list. Fits when ANY candidate matches ANY entry; unknown when either side has
 * nothing to compare.
 */
export function evaluateFitment(
    candidates: FitmentCandidate[],
    compatibility: CompatibilityEntry[],
    message?: string,
): FitmentVerdict {
    if (!candidates.length) return { status: 'unknown', vehicleLabel: '', message };
    if (!compatibility.length) {
        return { status: 'unknown', vehicleLabel: candidateLabel(candidates[0]), message };
    }
    const match = candidates.find((c) => compatibility.some((e) => candidateMatchesEntry(c, e)));
    if (match) return { status: 'fits', vehicleLabel: candidateLabel(match) };
    return { status: 'noFit', vehicleLabel: candidateLabel(candidates[0]) };
}
