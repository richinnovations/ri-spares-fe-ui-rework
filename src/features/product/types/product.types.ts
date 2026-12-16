// ─── Core Domain Types ────────────────────────────────────────────────────────

export interface VehicleContext {
    vin?: string;
    makeName?: string;
    modelName?: string;
    yearFrom?: string | number;
    engineCode?: string;
    /** Canonical TecDoc ids — present when the handoff resolved the vehicle;
     *  they let the fitment check use the pipeline verdict instead of the
     *  local fuzzy matcher. */
    linkageTargetId?: number;
    kTypeId?: number;
    linkageTargetType?: string;
}

export interface CompatibilityEntry {
    manufacturerName?: string;
    brand?: string;
    model?: string;
    modelName?: string;
    engine?: string;
    engineCode?: string;
    trim?: string;
    yearStart?: string | number;
    yearEnd?: string | number;
    referenceNumber?: string;
}

export interface AftermarketEntry {
    partNumber?: string;
    number?: string;
    brandName?: string;
    brand?: string;
    tier?: string;
    estimatedPrice?: string | number;
    catalogPrice?: string | number;
    image?: string;
    image_url?: string;
    title?: string;
    partName?: string;
    price?: string;
    category?: string;
    type?: string;
    id?: string;
}

export interface InterchangeEntry {
    partNumber?: string;
    brandName?: string;
    brand?: string;
}

/** A parts kit this product belongs to — backend-optional; the kit banner hides without it. */
export interface ProductKit {
    name: string;
    url?: string;
}

export interface RawProduct {
    partName?: string;
    part_name?: string;
    imageUrl?: string;
    image_url?: string;
    /** TecDoc-shaped media block (apresolver overlays self-hosted category images here). */
    media?: { thumbnailUrl?: string | null; gallery?: { thumbnailUrl?: string | null; cardUrl?: string | null }[] };
    partNumber?: string;
    brand?: { name?: string; qualityTier?: string } | string;
    makeName?: string;
    partType?: string;
    partDescription?: string;
    part_description?: string;
    subImages?: string[];
    specifications?: Record<string, string | number | boolean>;
    compatibility?: CompatibilityEntry[];
    aftermarket?: AftermarketEntry[];
    interchanges?: InterchangeEntry[];
    priceOptions?: { price?: number | string | null }[];
    currency?: string;
    kit?: ProductKit;
    offerLabel?: string;
}

export interface Product {
    raw?: RawProduct;
    title?: string;
    image?: string;
    price?: string | number | null;
    partNumber?: string;
    part_number?: string;
    id?: string;
    brand?: string;
    type?: string;
    category?: string;
    description?: string;
    subImages?: string[];
    vehicleContext?: VehicleContext;
    availabilityStatus?: string;
    quantityAvailable?: number;
    catalogItemId?: string | null;
}

export interface NormalizedProduct {
    title: string;
    image: string;
    price: string;
    priceValue: number | null;
    compareAtPrice: number | null;
    offerLabel: string | null;
    currency: string | null;
    partNo: string;
    brandName: string;
    partType: string;
    description: string;
    allImages: string[];
    specifications: Record<string, string | number | boolean>;
    compatibility: CompatibilityEntry[];
    aftermarket: AftermarketEntry[];
    interchanges: InterchangeEntry[];
    vehicleContext: VehicleContext | null;
    specRows: { label: string; value: string }[];
    compatByMake: Record<string, CompatibilityEntry[]>;
    fitLabels: string[];
    kit: ProductKit | null;
    inStock: boolean;
    availabilityStatus: string;
    catalogItemId: string | null;
}

// ─── Fitment Check ────────────────────────────────────────────────────────────

export type FitmentStatus = 'fits' | 'noFit' | 'unknown';

export interface FitmentVerdict {
    status: FitmentStatus;
    /** Human label of the vehicle the verdict is about (e.g. "Audi A4 2013"). */
    vehicleLabel: string;
    /** Optional message — resolver text for `unknown`, estimated-fit note for
     *  probable pipeline verdicts. */
    message?: string;
    /** Pipeline confidence (0-100) when the verdict came from the server. */
    confidence?: number;
    /** Which engine produced the verdict: the server pipeline check or the
     *  local fuzzy matcher (degraded path). */
    source?: 'pipeline' | 'local';
}

// ── Pipeline compatibility check (POST /catalog/check-compatibility) ─────────

export type PipelineFitmentStatus =
    | 'compatible'
    | 'probable'
    | 'not_compatible'
    | 'unknown_part'
    | 'unknown_vehicle';

/** Canonical vehicle reference extracted from a resolver response. */
export interface FitmentVehicleRef {
    linkageTargetId?: number;
    kTypeId?: number;
    linkageTargetType?: string;
    /** Display label for the verdict line. */
    label?: string;
    /** Qualifier when the ref is a best-effort pick (e.g. first of N variants). */
    note?: string;
}

/** `data` payload of the server's check-compatibility response. */
export interface ServerFitmentVerdict {
    fitmentAvailable: boolean;
    verdict: {
        status: PipelineFitmentStatus;
        confidence: number;
        message: string | null;
        part: {
            partNumber: string | null;
            brandName: string | null;
            partName: string | null;
            genericArticleId: number | null;
        };
        vehicle: {
            linkageTargetId: number | null;
            makeName: string | null;
            modelName: string | null;
            variantName: string | null;
            yearFrom: number | string | null;
            yearTo: number | string | null;
        } | null;
    } | null;
}

/** A resolved vehicle candidate to match against the product's compatibility list. */
export interface FitmentCandidate {
    make?: string;
    model?: string;
    yearFrom?: number;
    yearTo?: number;
    label?: string;
}

