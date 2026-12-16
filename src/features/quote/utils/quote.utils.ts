import type { Tone } from '@/types/ui';
import type { CheckoutLine } from '@/store/modules/checkout/checkoutSlice';
import type { QuoteItem } from '../types/quote.types';

/** Single source for quote status → Tag tone (dedupes the two legacy switches). */
export function quoteStatusTone(status: string | undefined): Tone {
    switch (status?.toUpperCase()) {
        case 'GENERATED':
        case 'FINALIZED':
        case 'DELIVERED':
        case 'ACCEPTED':
            return 'success';
        case 'PENDING':
        case 'PENDING_RFQ':
            return 'warning';
        case 'REJECTED':
            return 'error';
        case 'EXPIRED':
            return 'neutral';
        case 'RFQ_SENT':
        case 'SUPPLIER_RESPONDED':
        case 'PARTIAL_QUOTED':
        default:
            return 'info';
    }
}

/** Map a quote's line items into the unified CheckoutLine shape. */
export function toCheckoutLines(quote: QuoteItem): CheckoutLine[] {
    return (quote.lineItems ?? []).map((li) => ({
        id: li.id,
        title:
            li.catalogItem?.partName ??
            li.quotedPart?.partName ??
            li.quotedPart?.partNumber ??
            'Unknown Part',
        price: Number(
            li.effectiveFinalPrice ??
            li.quotedPrice ??
            li.catalogItem?.listPrice ??
            0,
        ),
        quantity: li.quantity ?? 1,
        image: li.quotedPart?.imageUrl ?? null,
        brand: li.quotedPart?.brand ?? null,
        partNumber:
            li.catalogItem?.partNumber ??
            li.quotedPart?.partNumber ??
            null,
        catalogItemId: li.catalogItem?.id ?? null,
    }));
}

/** Display total for a quote (finalTotal + currency symbol), verbatim legacy rules. */
export function formatAmount(q: QuoteItem): string {
    const v = q.finalTotal ?? null;
    if (v == null) return 'N/A';
    const currency = q.currency || 'USD';
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    return `${symbol}${Number(v).toFixed(2)}`;
}

/** Short "Mon D, YYYY" date used across quote detail fields ("—" when absent). */
export function fmtDate(v: string | null | undefined): string {
    if (!v) return '—';
    return new Date(v).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
