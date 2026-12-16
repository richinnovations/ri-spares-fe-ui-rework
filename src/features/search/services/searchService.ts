// src/features/search/services/searchService.ts
//
// Calls partlogiq-search directly via searchApi.
// searchApi baseURL = NEXT_PUBLIC_SEARCH_BACKEND_URL (e.g. http://localhost:50051/api/v1)

import searchApi from '@/lib/api/searchApi';
import type {
  AiAssistInfo,
  BulkSearchItemResult,
  BulkSearchResult,
  BulkSearchSummary,
  PartSearchResponseItem,
  SearchClarification,
  VehicleCandidate,
  VinSearchResult,
} from '../types/searchTypes';
import type {
  AftermarketOption,
  InterchangeRef,
  VehicleFitment,
} from '../types/listing.types';

// ── Backend response shapes ──────────────────────────────────────────────────

interface RawProduct {
  partId?: string;
  id?: string;
  catalogItemId?: string;      // UUID linking this part to the inventory catalog
  partNumber?: string;
  part_number?: string;
  partName?: string;
  part_name?: string;
  partDescription?: string;
  part_description?: string;
  imageUrl?: string;
  image_url?: string;
  /** TecDoc-shaped media block (apresolver overlays self-hosted category images here). */
  media?: { thumbnailUrl?: string | null; gallery?: { thumbnailUrl?: string | null; cardUrl?: string | null }[] };
  /** TecDoc generic article id — the part-category key for image lookups. */
  genericArticleId?: number | null;
  catalogPrice?: number | null;
  partType?: string;
  type?: string;
  availabilityStatus?: string;
  quantityAvailable?: number;
  currency?: string | null;
  priceOptions?: { price?: number | string | null }[];
  compatibility?: VehicleFitment[];
  aftermarket?: AftermarketOption[];
  interchanges?: InterchangeRef[];
  subImages?: string[];
  sub_images?: string[];
  [key: string]: unknown;
}

interface RawVehicle {
  id: string;
  vin: string;
  makeId?: string | number;
  make_id?: string | number;
  makeName?: string;
  make_name?: string;
  modelId?: string | number;
  model_id?: string | number;
  modelName?: string;
  model_name?: string;
  engineCode?: string;
  engine_code?: string;
  yearFrom?: string;
  year_from?: string;
  yearTo?: string | null;
  year_to?: string | null;
  imageUrl?: string;
  image_url?: string;
  ktypeId?: number | null;
  linkageTargetId?: number | null;
  genericArticleId?: number | null;
}

interface SearchBackendResponse {
  sessionToken?: string;
  status?: string;
  confidenceScore?: number;
  confidence_score?: number;
  clarification?: SearchClarification | null;
  message?: string;
  aiAssist?: AiAssistInfo | null;
  products?: RawProduct[];
  identifiedVehicles?: RawVehicle[];
  identified_vehicles?: RawVehicle[];
  vehicleCandidates?: VehicleCandidate[];
}

// ── Mapped frontend types ────────────────────────────────────────────────────

export interface MappedProduct extends PartSearchResponseItem {
  id: string;
  catalogItemId: string | null;  // UUID for the inventory catalog item (null if not linked)
  /** Brand name from the backend's brand object ('' when absent). */
  brand: string;
  title: string;
  description: string;
  image: string | null;
  price: number | null;
  category: string;
  availabilityStatus: string;
  quantityAvailable: number;
  /** TecDoc generic article id for exact part-category image lookups (null until
   *  the search service passes it through). */
  genericArticleId: number | null;
  raw: RawProduct & {
    compatibility: VehicleFitment[];
    aftermarket: AftermarketOption[];
    interchanges: InterchangeRef[];
    subImages: string[];
  };
}

export interface SmartSearchResult {
  sessionToken?: string;
  status?: string;
  confidenceScore?: number;
  clarification?: SearchClarification | null;
  message?: string;
  /** Present on SESSION_ENDED — whether the LLM assist was tried / helped. */
  aiAssist?: AiAssistInfo | null;
  products: MappedProduct[];
  identifiedVehicles: VinSearchResult[];
  /** "Which version?" candidates the user picks from on NEED_MORE_INFO. */
  vehicleCandidates: VehicleCandidate[];
}

// ── Mappers ──────────────────────────────────────────────────────────────────

function mapProduct(p: RawProduct): MappedProduct {
  // The UUID validator — only pass through a real UUID as catalogItemId
  const isUUID = (s?: string) =>
    !!s && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);

  // catalogItemId: prefer explicit field, then fall back to partId/id if they are UUIDs
  // const rawCatalogId = p.catalogItemId || p.partId || p.id;
  const catalogItemId = isUUID(p.catalogItemId) ? p.catalogItemId! : null;

  const brand = (p.brand as { name?: string } | undefined)?.name ?? '';

  // Prefer explicit image fields; fall back to the TecDoc media block
  // (card size for the listing, thumbnail as last resort).
  const mediaImage =
    p.media?.gallery?.[0]?.cardUrl ?? p.media?.thumbnailUrl ?? null;

  return {
    id: p.partId ?? p.id ?? p.partNumber ?? p.part_number ?? '',
    catalogItemId,
    brand,
    title: p.partName ?? p.part_name ?? p.partNumber ?? '',
    description: p.partDescription ?? p.part_description ?? '',
    image: p.imageUrl ?? p.image_url ?? mediaImage,
    price: p.catalogPrice ?? null,
    partNumber: p.partNumber ?? p.part_number ?? '',
    partName: p.partName ?? p.part_name ?? '',
    partDescription: p.partDescription ?? p.part_description ?? '',
    imageUrl: p.imageUrl ?? p.image_url ?? mediaImage ?? '',
    type: p.type ?? p.partType ?? 'oem',
    category: p.partType ?? p.type ?? 'OEM',
    availabilityStatus: p.availabilityStatus ?? 'NOT_LISTED',
    quantityAvailable: p.quantityAvailable ?? 0,
    genericArticleId: p.genericArticleId ?? null,
    compatibility: (p.compatibility ?? []) as PartSearchResponseItem['compatibility'],
    aftermarket: (p.aftermarket ?? []) as PartSearchResponseItem['aftermarket'],
    subImages: p.subImages ?? p.sub_images ?? [],
    raw: {
      ...p,
      compatibility: p.compatibility ?? [],
      aftermarket: p.aftermarket ?? [],
      interchanges: p.interchanges ?? [],
      subImages: p.subImages ?? p.sub_images ?? [],
    },
  };
}

function mapVehicle(v: RawVehicle): VinSearchResult {
  return {
    id: v.id,
    vin: v.vin,
    makeId: Number(v.makeId ?? v.make_id),
    makeName: v.makeName ?? v.make_name ?? '',
    modelId: Number(v.modelId ?? v.model_id),
    modelName: v.modelName ?? v.model_name ?? '',
    engineCode: v.engineCode ?? v.engine_code ?? '',
    yearFrom: v.yearFrom ?? v.year_from ?? '',
    yearTo: v.yearTo ?? v.year_to ?? null,
    ktypeId: v.ktypeId ?? null,
    linkageTargetId: v.linkageTargetId ?? null,
    genericArticleId: v.genericArticleId ?? null,
  };
}

function mapSearchResponse(raw: SearchBackendResponse): SmartSearchResult {
  return {
    sessionToken: raw.sessionToken,
    status: raw.status,
    confidenceScore: raw.confidenceScore ?? raw.confidence_score,
    clarification: raw.clarification ?? null,
    message: raw.message,
    aiAssist: raw.aiAssist ?? null,
    products: (raw.products ?? []).map(mapProduct),
    identifiedVehicles: (raw.identifiedVehicles ?? raw.identified_vehicles ?? []).map(mapVehicle),
    vehicleCandidates: raw.vehicleCandidates ?? [],
  };
}

// ── Service ──────────────────────────────────────────────────────────────────

type QueryType = 'SMART' | 'PART_NUMBER' | 'VIN_LOOKUP';

interface InputPayload {
  text?: string;
  image?: { url: string };
  audio?: { url: string; transcript?: string };
  document?: { url: string };
  vehicleContext?: Record<string, unknown>;
}

export const searchService = {
  searchSmart: async (
    queryType: QueryType,
    inputPayload: InputPayload,
    sessionToken?: string,
    signal?: AbortSignal,
  ): Promise<SmartSearchResult> => {
    const payload: Record<string, unknown> = { queryType, inputPayload };
    if (sessionToken) payload.sessionToken = sessionToken;

    const { data } = await searchApi.post<SearchBackendResponse>('/search/search', payload, { signal });
    return mapSearchResponse(data);
  },

  searchByText: async (query: string): Promise<MappedProduct[]> => {
    const res = await searchService.searchSmart('SMART', { text: query });
    return res.products;
  },

  searchByPartNumber: async (partNumber: string, signal?: AbortSignal): Promise<MappedProduct[]> => {
    const res = await searchService.searchSmart('PART_NUMBER', { text: partNumber }, undefined, signal);
    return res.products;
  },

  searchByVin: async (vin: string): Promise<VinSearchResult[]> => {
    const res = await searchService.searchSmart('VIN_LOOKUP', { text: vin });
    return res.identifiedVehicles;
  },

  searchByVinParts: async (text: string, vehicleContext: Record<string, unknown>): Promise<MappedProduct[]> => {
    const vinContextString = `VIN:[${vehicleContext.vin as string}]`;
    const res = await searchService.searchSmart('SMART', { text: `${vinContextString} ${text}` });
    return res.products;
  },

  searchByImage: async (imageUrl: string): Promise<MappedProduct[]> => {
    const res = await searchService.searchSmart('SMART', { image: { url: imageUrl } });
    return res.products;
  },

  searchViaAI: async (naturalLanguageQuery: string): Promise<MappedProduct[]> => {
    return searchService.searchByText(naturalLanguageQuery);
  },

  getRelatedParts: async (partNumber: string, brand: string, signal?: AbortSignal): Promise<MappedProduct[]> => {
    const res = await searchService.searchSmart(
      'SMART',
      { text: `find related maintenance parts for ${partNumber} from ${brand}` },
      undefined,
      signal,
    );
    return res.products;
  },

  getProductById: async (id: string, signal?: AbortSignal): Promise<MappedProduct | null> => {
    const results = await searchService.searchByPartNumber(decodeURIComponent(id), signal);
    return results[0] ?? null;
  },

  /**
   * Bulk search — one uploaded line per item. Each runs the full pipeline
   * server-side (auto-classified VIN / part number / free text).
   */
  searchBulk: async (items: string[]): Promise<BulkSearchResult> => {
    interface RawBulkItem {
      input: string;
      status: BulkSearchItemResult['status'];
      sessionToken: string | null;
      confidenceScore: number;
      productCount: number;
      products?: RawProduct[];
      identifiedVehicles?: RawVehicle[];
      error?: string;
    }
    const { data } = await searchApi.post<{ results: RawBulkItem[]; summary: BulkSearchSummary }>(
      '/search/bulk',
      { items },
    );
    return {
      summary: data.summary,
      results: (data.results ?? []).map((r) => ({
        input: r.input,
        status: r.status,
        sessionToken: r.sessionToken,
        confidenceScore: r.confidenceScore,
        productCount: r.productCount,
        topMatch:
          r.products?.[0]?.partName ??
          r.products?.[0]?.part_name ??
          (r.identifiedVehicles?.[0]
            ? `${r.identifiedVehicles[0].makeName ?? ''} ${r.identifiedVehicles[0].modelName ?? ''}`.trim()
            : ''),
        error: r.error,
      })),
    };
  },

  getPopularSearches: async (limit = 4): Promise<string[]> => {
    const { data } = await searchApi.post<{ popularSearches?: string[] }>('/search/popular', { limit });
    return data.popularSearches ?? [];
  },

  getSuggestions: async (text: string, limit = 10): Promise<string[]> => {
    const { data } = await searchApi.post<{ suggestions?: string[] }>('/search/suggest', { text, limit });
    return data.suggestions ?? [];
  },

  syncGuestSession: async (guestId: string, customerId: string): Promise<void> => {
    // Wire contract: the search server reads `userId` (search.controller.ts) — `customerId` is silently ignored.
    await searchApi.post('/search/sync-guest', { guestId, userId: customerId });
  },
};
