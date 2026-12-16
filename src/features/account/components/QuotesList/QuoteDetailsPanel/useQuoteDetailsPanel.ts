// Derived display values for the expandable quote details panel, lifted
// VERBATIM from the legacy inline QuoteDetailsPanel component (no state).

import type { QuoteItem, QuoteLineItem } from '@/features/quote/types/quote.types';

export function useQuoteDetailsPanel(quote: QuoteItem) {
    const lineItems: QuoteLineItem[] = quote.lineItems ?? [];
    const currency = quote.currency || 'USD';
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;

    const fmt = (v: number | string | null | undefined) => {
        if (v == null) return '—';
        const n = Number(v);
        if (!Number.isFinite(n)) return '—';
        return `${symbol}${n.toFixed(2)}`;
    };

    const status = quote.status?.toUpperCase() ?? '';
    const isFinalized = ['FINALIZED', 'DELIVERED', 'ACCEPTED'].includes(status);

    const pricedItems = lineItems.filter((li) => li.effectiveFinalPrice != null);
    const unpricedItems = lineItems.filter((li) => li.effectiveFinalPrice == null);

    const distinctSuppliers = Array.from(
        new Map(
            lineItems
                .map((li) => li.effectiveSupplier)
                .filter(
                    (s): s is { id: string; businessName: string | null } => s != null,
                )
                .map((s) => [s.id, s]),
        ).values(),
    );

    const subtotal = pricedItems.reduce(
        (acc, li) => acc + (li.effectiveFinalPrice ?? 0) * (li.quantity ?? 0),
        0,
    );
    const totalQuantity = pricedItems.reduce((acc, li) => acc + (li.quantity ?? 0), 0);

    return {
        lineItems,
        fmt,
        isFinalized,
        pricedItems,
        unpricedItems,
        distinctSuppliers,
        subtotal,
        totalQuantity,
    };
}
