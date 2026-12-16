'use client';

// All quotes-list logic, lifted VERBATIM from the legacy QuotesList component.
// The cart-merge flow (handleGoToCart) and the quote-checkout flow
// (handleBuyNow → startQuoteCheckout) are load-bearing — behavior must not drift.

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { notifications } from '@mantine/notifications';
import { useAppDispatch } from '@/store/hooks';
import { startQuoteCheckout } from '@/store/modules/checkout/checkoutSlice';
import { quoteService } from '@/features/quote/services/quoteService';
import { cartService } from '@/features/cart/services/cartService';
import type { QuoteItem } from '@/features/quote/types/quote.types';
import { toCheckoutLines } from '@/features/quote/utils/quote.utils';
import { UI_TEXT } from '@/features/shared/config/textConstants';

const text = UI_TEXT.account.quotes;

export type TabValue = 'all' | 'in-stock' | 'out-of-stock';

export const isInStock = (q: QuoteItem) =>
    (q.scenario ?? '').toUpperCase() === 'IN_STOCK';

/** Axios-ish error shape used to surface backend messages (no `any`). */
interface ApiErrorLike {
    response?: { data?: { message?: string } };
    message?: string;
}

export function useQuotesList() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [quotes, setQuotes] = useState<QuoteItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [cartingQuoteId, setCartingQuoteId] = useState<string | null>(null);
    const [expandedQuoteId, setExpandedQuoteId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<TabValue>('all');

    const fetchQuotes = async () => {
        try {
            const quotesList = await quoteService.listQuotes();
            setQuotes(quotesList as unknown as QuoteItem[]);
        } catch (err) {
            console.error('Error fetching quotes:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();
    }, []);

    const counts = useMemo(() => {
        const inStockCount = quotes.filter(isInStock).length;
        return {
            all: quotes.length,
            inStock: inStockCount,
            outOfStock: quotes.length - inStockCount,
        };
    }, [quotes]);

    const visibleQuotes = useMemo(() => {
        if (activeTab === 'in-stock') return quotes.filter(isInStock);
        if (activeTab === 'out-of-stock') return quotes.filter((q) => !isInStock(q));
        return quotes;
    }, [quotes, activeTab]);

    const canBuyNow = (q: QuoteItem) => {
        if (isInStock(q)) return false;
        const s = q.status?.toUpperCase();
        return s === 'FINALIZED' || s === 'DELIVERED';
    };

    const toggleExpand = (quoteId: string) => {
        setExpandedQuoteId((prev) => (prev === quoteId ? null : quoteId));
    };

    const handleTabChange = (value: string) => {
        setActiveTab((value as TabValue) ?? 'all');
        setExpandedQuoteId(null);
    };

    // ── In-stock: add items to cart (override duplicates) and navigate ───
    const handleGoToCart = async (quote: QuoteItem) => {
        const lines = quote.lineItems ?? [];
        if (lines.length === 0) {
            router.push('/cart');
            return;
        }

        setCartingQuoteId(quote.id);

        try {
            const cart = await cartService.getCart();
            const existingByCatalogId = new Map<string, { id: string }>();
            for (const item of cart.items ?? []) {
                if (item.catalogItemId) {
                    existingByCatalogId.set(item.catalogItemId, { id: item.id });
                }
            }

            const ops: Promise<unknown>[] = [];
            for (const li of lines) {
                const catalogItemId = li.catalogItem?.id ?? null;
                const quantity = li.quantity ?? 1;
                if (quantity <= 0) continue;

                if (catalogItemId && existingByCatalogId.has(catalogItemId)) {
                    const existing = existingByCatalogId.get(catalogItemId)!;
                    ops.push(cartService.updateItem(existing.id, quantity));
                } else {
                    const partNumber =
                        li.catalogItem?.partNumber ??
                        li.quotedPart?.partNumber ??
                        undefined;
                    const partName =
                        li.catalogItem?.partName ??
                        li.quotedPart?.partName ??
                        undefined;
                    const brand = li.quotedPart?.brand ?? undefined;
                    const image = li.quotedPart?.imageUrl ?? undefined;
                    const priceRaw =
                        li.effectiveFinalPrice ??
                        li.quotedPrice ??
                        li.catalogItem?.listPrice ??
                        null;
                    const price =
                        priceRaw != null ? Number(priceRaw) : undefined;

                    ops.push(
                        cartService.addItem({
                            catalogItemId: catalogItemId ?? null,
                            quantity,
                            title: partName,
                            price,
                            image,
                            brand,
                            partNumber,
                        }),
                    );
                }
            }

            await Promise.all(ops);

            notifications.show({
                title: text.notifications.itemsAddedTitle,
                message: text.notifications.itemsAddedMessage(lines.length, quote.quoteNumber),
                color: 'green',
            });

            router.push('/cart');
        } catch (err) {
            console.error('Failed to add quote items to cart:', err);
            const apiErr = err as ApiErrorLike | null;
            notifications.show({
                title: text.notifications.cartErrorTitle,
                message:
                    apiErr?.response?.data?.message ??
                    apiErr?.message ??
                    text.notifications.unexpectedError,
                color: 'red',
            });
            setCartingQuoteId(null);
        }
    };

    // ── Out-of-stock FINALIZED/DELIVERED: route through full checkout ─────
    const handleBuyNow = (quote: QuoteItem) => {
        const items = toCheckoutLines(quote);
        if (items.length === 0) {
            notifications.show({
                title: text.notifications.noItemsTitle,
                message: text.notifications.noItemsMessage,
                color: 'red',
            });
            return;
        }

        const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

        dispatch(
            startQuoteCheckout({
                quoteId: quote.id,
                items,
                total,
                currency: quote.currency ?? 'USD',
            }),
        );
        router.push('/checkout/delivery');
    };

    return {
        loading,
        counts,
        visibleQuotes,
        activeTab,
        expandedQuoteId,
        cartingQuoteId,
        canBuyNow,
        toggleExpand,
        handleTabChange,
        handleGoToCart,
        handleBuyNow,
    };
}
