import type { AftermarketOption, VehicleFitment } from './listing.types';

// Canonical wire shapes live in listing.types.ts (they mirror the backend's
// SearchResponseBuilder). These aliases keep older import paths working.
export type PartCompatibility = VehicleFitment;
export type AftermarketPart = AftermarketOption;

export interface PartSearchResponseItem {
    partNumber: string;
    type: 'oem' | string;
    partName: string;
    partDescription: string;
    imageUrl: string;
    compatibility: PartCompatibility[];
    aftermarket: AftermarketPart[];
    subImages?: string[];
}

export interface PartSearchRequest {
    customerId: string;
    sessionToken: string;
    queryType: 'PART_SEARCH';
    inputPayload: {
        text: string;
    };
}

export interface VinSearchResult {
    id: string;
    vin: string;
    makeId: number;
    makeName: string;
    modelId: number;
    modelName: string;
    engineCode: string;
    yearFrom: string;
    yearTo: string | null;
    /** TecDoc identity from the resolver (present on resolver-backed results) */
    ktypeId?: number | null;
    linkageTargetId?: number | null;
    genericArticleId?: number | null;
}

// ── Bulk search (mirrors the server's BulkSearchResponse) ───────────────────

export type BulkItemStatus =
    | 'CREATED'
    | 'NEED_MORE_INFO'
    | 'NO_MATCH'
    | 'SESSION_ENDED'
    | 'ERROR';

/** Per-item outcome of a bulk search (one uploaded line each). */
export interface BulkSearchItemResult {
    input: string;
    status: BulkItemStatus;
    sessionToken: string | null;
    confidenceScore: number;
    productCount: number;
    /** First matched part's display name (empty when nothing matched). */
    topMatch: string;
    error?: string;
}

export interface BulkSearchSummary {
    total: number;
    identified: number;
    needMoreInfo: number;
    noMatch: number;
    errors: number;
}

export interface BulkSearchResult {
    results: BulkSearchItemResult[];
    summary: BulkSearchSummary;
}

// ── partlogiq-search response contract (mirrors SearchPipelineResponse) ─────

/** Clarification block sent with NEED_MORE_INFO (mirrors ClarificationDTO). */
export interface SearchClarification {
    message: string;
    requiredFields: { field: string; label: string; examples: string[] }[];
    suggestions: string[];
}

/** One "which version?" candidate (mirrors the server's VehicleCandidateDTO). */
export interface VehicleCandidate {
    linkageTargetId: number | null;
    linkageTargetType: string;
    ktypeId: number | null;
    variantDisplay: string;
    yearFrom: number | null;
    yearTo: number | null;
    facets: {
        fuel: string | null;
        body: string | null;
        power: string | null;
        cc: number | null;
        engineLiters: string | null;
        drive: string | null;
    };
    makerId: number | null;
    makerName: string | null;
    modelSeriesId: number | null;
    modelSeriesName: string | null;
}

/** LLM-assist outcome surfaced on terminal responses (mirrors AiAssistInfoDTO). */
export interface AiAssistInfo {
    llmTried: boolean;
    llmHelped: boolean;
}

/** Search lifecycle status tracked in the Redux slice. */
export type SearchUiStatus =
    | 'IDLE'
    | 'LOADING'
    | 'SUCCEEDED'
    | 'FAILED'
    | 'NEED_MORE_INFO'
    | 'SESSION_ENDED';

/** Search mode — single vocabulary shared by the hero bar and the Redux slice.
 *  (Hero enum values map onto these; see SEARCH_TYPE_OPTIONS.) */
export type SearchMode = 'semantic' | 'part' | 'vin' | 'vin_parts' | 'text' | 'image';
