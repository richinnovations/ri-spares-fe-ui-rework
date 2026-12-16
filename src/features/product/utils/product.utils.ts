import type { MappedProduct } from '@/features/search/services/searchService';
import type { ListingCard } from '@/features/search/types/listing.types';
import type { AftermarketOption } from '@/features/search/types/listing.types';
import { toChildCard } from '@/features/search/utils/sectioning';
import { toNumericPrice, formatPrice as formatListingPrice } from '@/features/search/utils/price';
import type {
    Product,
    RawProduct,
    CompatibilityEntry,
    NormalizedProduct,
    VehicleContext,
} from '../types/product.types';

export const FALLBACK_IMAGE = '/images/part-placeholder.svg';

const HANDOFF_KEY_PREFIX = 'plq_product_';

// ─── Resolvers ────────────────────────────────────────────────────────────────

export function resolveBrandName(
    productBrand: string | undefined,
    rawBrand: { name?: string; qualityTier?: string } | string | undefined,
    makeName: string | undefined,
): string {
    if (productBrand) return productBrand;
    if (rawBrand) {
        if (typeof rawBrand === 'object') return rawBrand.name ?? '';
        return rawBrand;
    }
    return makeName ?? '';
}

export function resolvePartType(
    productType: string | undefined,
    productCategory: string | undefined,
    rawPartType: string | undefined,
    rawBrand: { name?: string; qualityTier?: string } | string | undefined,
): string {
    if (productType) return productType;
    if (rawPartType) return rawPartType;
    if (productCategory) return productCategory;
    if (rawBrand && typeof rawBrand === 'object' && rawBrand.qualityTier) {
        return rawBrand.qualityTier;
    }
    return '';
}

export function formatPrice(value: string | number | null | undefined): string {
    if (value === undefined || value === null || value === '') return '';
    const num = Number(value);
    return isNaN(num) ? String(value) : `$${num.toFixed(2)}`;
}

// ─── Session handoff (search listing → product page) ─────────────────────────

/**
 * Persist the clicked product for the detail route and return the encoded id,
 * or null when the product has no routable identifier. Storage failures are
 * non-fatal — the detail page falls back to a network fetch.
 */
export function writeProductHandoff(
    product: MappedProduct,
    vehicleContext?: VehicleContext | null,
): string | null {
    const rawId =
        ((product.raw as RawProduct | undefined)?.partNumber as string | undefined) ||
        ((product.raw as { part_number?: string } | undefined)?.part_number) ||
        product.partNumber ||
        product.id;
    if (!rawId) return null;
    const id = encodeURIComponent(rawId);
    const payload = vehicleContext ? { ...product, vehicleContext } : product;
    try {
        sessionStorage.setItem(`${HANDOFF_KEY_PREFIX}${id}`, JSON.stringify(payload));
    } catch {
        /* storage full/unavailable — detail page will fetch instead */
    }
    return id;
}

/** Read a handed-off product; undefined when absent, unparsable, or not in a browser. */
export function readProductHandoff(id: string): MappedProduct | undefined {
    if (typeof window === 'undefined') return undefined;
    try {
        const stored = sessionStorage.getItem(`${HANDOFF_KEY_PREFIX}${id}`);
        if (!stored) return undefined;
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
        return parsed as MappedProduct;
    } catch {
        return undefined;
    }
}

// ─── Related-products rail ────────────────────────────────────────────────────

/**
 * Merge the product's own aftermarket options with fetched related products
 * into one rail, deduped by part number, excluding the product itself.
 */
export function buildRailItems(
    product: MappedProduct | null | undefined,
    relatedCards: ListingCard[],
): ListingCard[] {
    const aftermarketCards: ListingCard[] = [];
    if (product) {
        for (const entry of ((product.raw?.aftermarket ?? []) as AftermarketOption[])) {
            const card = toChildCard(product, entry, 'aftermarket');
            if (card) aftermarketCards.push(card);
        }
    }

    const ownPartNumber = product?.partNumber?.toLowerCase() ?? '';
    const seen = new Set<string>();
    const rail: ListingCard[] = [];
    for (const card of [...aftermarketCards, ...relatedCards]) {
        const key = card.partNumber?.toLowerCase() ?? card.id;
        if (!key || key === ownPartNumber || seen.has(key)) continue;
        seen.add(key);
        rail.push(card);
    }
    return rail;
}

// ─── Product Normalization ────────────────────────────────────────────────────

/** Highest real priceOption above the current price → strike-through compare-at. */
function compareAtFrom(raw: RawProduct | undefined, price: number | null): number | null {
    const options = raw?.priceOptions ?? [];
    if (!Array.isArray(options) || options.length < 2 || price == null) return null;
    const numeric = options
        .map((o) => toNumericPrice(o?.price))
        .filter((n): n is number => n != null);
    if (numeric.length < 2) return null;
    const max = Math.max(...numeric);
    return max > price ? max : null;
}

// Same predicate the listing uses — orderable needs a catalog link, stock and a price.
function computeInStock(
    availabilityStatus: string,
    catalogItemId: string | null,
    quantityAvailable: number,
    price: number | null,
): boolean {
    return (
        availabilityStatus === 'IN_STOCK' &&
        !!catalogItemId &&
        quantityAvailable > 0 &&
        (price ?? 0) > 0
    );
}

export function normalizeProduct(product: Product): NormalizedProduct {
    const raw: RawProduct = product?.raw ?? (product as unknown as RawProduct);

    const title       = product?.title      ?? raw?.partName       ?? raw?.part_name      ?? '';
    const image       = product?.image      ?? raw?.imageUrl       ?? raw?.image_url
                        ?? raw?.media?.gallery?.[0]?.cardUrl ?? raw?.media?.thumbnailUrl ?? FALLBACK_IMAGE;
    const priceValue  = toNumericPrice(product?.price);
    const currency    = raw?.currency ?? null;
    const price       = formatListingPrice(priceValue, currency) ?? '';
    const partNo      = product?.partNumber ?? product?.part_number ?? raw?.partNumber    ?? product?.id ?? '';
    const brandName   = resolveBrandName(product?.brand, raw?.brand, raw?.makeName);
    const partType    = resolvePartType(product?.type, product?.category, raw?.partType, raw?.brand);
    const description = product?.description ?? raw?.partDescription ?? raw?.part_description ?? '';

    const subImages: string[]  = product?.subImages ?? raw?.subImages ?? [];
    const allImages: string[]  = [image, ...subImages].filter(Boolean);
    const specifications       = raw?.specifications ?? {} as Record<string, string | number | boolean>;
    const compatibility: CompatibilityEntry[] = raw?.compatibility ?? [];
    const aftermarket          = raw?.aftermarket  ?? [];
    const interchanges         = raw?.interchanges ?? [];
    const vehicleContext       = product?.vehicleContext ?? null;

    const specRows = Object.entries(specifications).map(([key, val]) => ({
        label: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        value: String(val),
    }));

    const compatByMake: Record<string, CompatibilityEntry[]> = {};
    compatibility.forEach((c) => {
        const make = c.manufacturerName ?? c.brand ?? 'Unknown';
        if (!compatByMake[make]) compatByMake[make] = [];
        compatByMake[make].push(c);
    });

    const fitLabels = Array.from(
        new Set(
            compatibility.map((c) =>
                `${c.brand ?? c.manufacturerName ?? ''} ${c.model ?? c.modelName ?? ''}`.trim()
            )
        )
    );

    const availabilityStatus = product?.availabilityStatus ?? 'NOT_LISTED';
    const catalogItemId = product?.catalogItemId ?? null;
    const quantityAvailable = product?.quantityAvailable ?? 0;

    return {
        title, image, price, partNo, brandName, partType, description,
        allImages, specifications, compatibility, aftermarket, interchanges,
        vehicleContext, specRows, compatByMake, fitLabels,
        priceValue,
        currency,
        compareAtPrice: compareAtFrom(raw, priceValue),
        offerLabel: raw?.offerLabel ?? null,
        kit: raw?.kit ?? null,
        availabilityStatus,
        catalogItemId,
        inStock: computeInStock(availabilityStatus, catalogItemId, quantityAvailable, priceValue),
    };
}
