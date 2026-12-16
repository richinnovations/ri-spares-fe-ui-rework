'use client';

// All cart-page logic, lifted VERBATIM from the legacy CartPage component.
// The optimistic-update + stock-reconciliation state machine and the quote
// flow are load-bearing — behavior must not drift.

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
    removeFromCart,
    updateQuantity,
    selectCartItems,
    selectCartTotal,
    setCartItems,
} from '@/store/modules/cart/slice';
import type { CartItem } from '@/store/modules/cart/slice';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import { cartService } from '../../services/cartService';
import { quoteService } from '@/features/quote/services/quoteService';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import {
    getApiErrorMessage,
    isItemOutOfStock,
    isUUID,
    mapBackendCart,
    parseAvailableFromMessage,
    toNum,
} from '../../utils/cart.utils';
import { CLOSED_STOCK_CONFIRM, type StockConfirmState } from '../../types/cart.types';

export function useCartPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const items = useAppSelector(selectCartItems);
    const cartTotal = useAppSelector(selectCartTotal);

    // Auth guard
    const { isLoggedIn, loading: authLoading } = useAuthStatus();

    // Fetch cart from backend on mount (after auth resolves)
    useEffect(() => {
        if (!isLoggedIn || authLoading) return;
        cartService.getCart()
            .then((cart) => {
                if (cart?.items?.length) {
                    dispatch(setCartItems(mapBackendCart(cart.items)));
                }
            })
            .catch((err) => console.warn('Failed to load cart from backend:', err));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedIn, authLoading]);

    // Quote request state
    const [quoteLoading, setQuoteLoading] = useState(false);
    const [quoteModalOpen, setQuoteModalOpen] = useState(false);
    const [quoteSuccess, setQuoteSuccess] = useState(false);
    const [quoteError, setQuoteError] = useState<string | null>(null);

    // Stock-exceed state
    const [knownAvailable, setKnownAvailable] = useState<Record<string, number>>({});
    const [exceededIds, setExceededIds] = useState<Set<string>>(new Set());
    const [stockConfirm, setStockConfirm] = useState<StockConfirmState>(CLOSED_STOCK_CONFIRM);

    // Delete cart item — call backend then update local Redux state
    const handleRemoveItem = useCallback(async (id: string) => {
        try {
            await cartService.removeItem(id);
        } catch (err) {
            console.warn('Failed to delete cart item from backend:', err);
        } finally {
            dispatch(removeFromCart(id));
            setExceededIds(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
            setKnownAvailable(prev => {
                if (!(id in prev)) return prev;
                const rest = { ...prev };
                delete rest[id];
                return rest;
            });
        }
    }, [dispatch]);

    // Update cart item quantity
    const handleUpdateQuantity = useCallback(async (id: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            await handleRemoveItem(id);
            return;
        }

        const current = items.find(i => i.id === id);
        const previousQty = current?.quantity ?? 1;
        const knownCap = knownAvailable[id];
        const alreadyExceeded = exceededIds.has(id);

        // If we already know this item exceeds stock and the user is bumping
        // *past* the known cap, re-prompt without round-tripping
        if (typeof knownCap === 'number' && newQuantity > knownCap && !alreadyExceeded) {
            dispatch(updateQuantity({ id, quantity: newQuantity })); // optimistic
            setStockConfirm({
                open: true,
                itemId: id,
                requestedQty: newQuantity,
                availableQty: knownCap,
                previousQty,
            });
            return;
        }

        // If they've already accepted exceeding, check if they're now back within stock
        if (alreadyExceeded) {
            dispatch(updateQuantity({ id, quantity: newQuantity }));

            // If new quantity is within the known cap, restore to in-stock and persist
            if (typeof knownCap === 'number' && newQuantity <= knownCap) {
                setExceededIds(prev => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });

                try {
                    await cartService.updateItem(id, newQuantity);
                } catch (err) {
                    console.warn('Failed to sync clamped quantity to backend:', err);
                }
            }
            return;
        }

        // Normal path: optimistic update + API call
        dispatch(updateQuantity({ id, quantity: newQuantity }));

        try {
            await cartService.updateItem(id, newQuantity);
            // Success — clear any stale cap we had stored
            setKnownAvailable(prev => {
                if (!(id in prev)) return prev;
                const rest = { ...prev };
                delete rest[id];
                return rest;
            });
        } catch (err: unknown) {
            const backendMsg = getApiErrorMessage(err);
            const available = parseAvailableFromMessage(backendMsg);

            if (available !== null) {
                setKnownAvailable(prev => ({ ...prev, [id]: available }));
                setStockConfirm({
                    open: true,
                    itemId: id,
                    requestedQty: newQuantity,
                    availableQty: available,
                    previousQty,
                });
            } else {
                // Unknown error — revert
                dispatch(updateQuantity({ id, quantity: previousQty }));
                console.warn('Failed to update cart item on backend:', err);
            }
        }
    }, [items, knownAvailable, exceededIds, dispatch, handleRemoveItem]);

    // Accept exceeding stock — keep requested qty locally, mark as exceeded → moves to OOS
    const handleAcceptStockExceed = useCallback(() => {
        const { itemId } = stockConfirm;
        if (!itemId) {
            setStockConfirm(s => ({ ...s, open: false }));
            return;
        }
        setExceededIds(prev => new Set(prev).add(itemId));
        setStockConfirm(s => ({ ...s, open: false }));
    }, [stockConfirm]);

    // Cancel — clamp quantity to availableQty and persist
    const handleCancelStockExceed = useCallback(async () => {
        const { itemId, availableQty } = stockConfirm;
        if (!itemId) {
            setStockConfirm(s => ({ ...s, open: false }));
            return;
        }

        dispatch(updateQuantity({ id: itemId, quantity: availableQty }));
        setExceededIds(prev => {
            const next = new Set(prev);
            next.delete(itemId);
            return next;
        });
        setStockConfirm(s => ({ ...s, open: false }));

        try {
            if (availableQty > 0) {
                await cartService.updateItem(itemId, availableQty);
            }
        } catch (err) {
            console.warn('Failed to clamp cart item to availableQty:', err);
        }
    }, [stockConfirm, dispatch]);

    // Out-of-stock split + in-stock-only totals (fixed delivery fee)
    const inStockItems = items.filter(item => !isItemOutOfStock(item, exceededIds));
    const outOfStockItems = items.filter(item => isItemOutOfStock(item, exceededIds));

    const inStockSubtotal = inStockItems.reduce(
        (sum, item) => sum + toNum(item.price) * item.quantity,
        0,
    );
    const inStockDeliveryFee = inStockItems.length > 0 ? 20.00 : 0;
    const inStockTotal = inStockSubtotal + inStockDeliveryFee;


    const loadCart = useCallback(async () => {
    try {
        const cart = await cartService.getCart();
        dispatch(setCartItems(cart?.items?.length ? mapBackendCart(cart.items) : []));
    } catch (err) {
        console.warn('Failed to load cart from backend:', err);
    }
        }, [dispatch]);

        useEffect(() => {
            if (!isLoggedIn || authLoading) return;
            void loadCart();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [isLoggedIn, authLoading]);

    const handleRequestQuote = useCallback(async () => {
        setQuoteLoading(true);
        setQuoteError(null);
        setQuoteSuccess(false);

        try {
            const quoteItems = items.map((item: CartItem) => {
                const priceNum = toNum(item.unitPrice || item.price);

                const fallbackId =
                    typeof crypto !== 'undefined' && crypto.randomUUID
                        ? crypto.randomUUID()
                        : '00000000-0000-0000-0000-000000000000';
                const validId = isUUID(item.id) ? item.id : fallbackId;
                return {
                    id: fallbackId,
                    quantity: item.quantity,
                    unitPrice: priceNum.toFixed(2),
                    lineTotal: (priceNum * item.quantity).toFixed(2),
                    currency: 'USD',
                    catalogItem: {
                        id: validId,
                        supplierSku: item.partNumber || null,
                        listPrice: priceNum.toFixed(2),
                        part: {
                            id: validId,
                            partNumber: item.partNumber || '',
                            partName: item.title,
                            imageUrl: item.image || null,
                            brand: item.brand || 'OEM',
                        },
                        inStock: item.inStock,
                        availableQty: item.quantity,
                    },
                };
            });

            await quoteService.processQuote({
                items: quoteItems,
                subtotal: parseFloat(cartTotal.toFixed(2)),
                currency: 'USD',
            });
            setQuoteSuccess(true);
            await loadCart();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : UI_TEXT.cart.quoteModal.networkFallback;
            setQuoteError(msg);
        } finally {
            setQuoteLoading(false);
            setQuoteModalOpen(true);
        }
    }, [items, cartTotal]);

    return {
        items,
        inStockItems,
        outOfStockItems,
        inStockSubtotal,
        inStockDeliveryFee,
        inStockTotal,
        authLoading,
        isLoggedIn,
        quoteLoading,
        quoteModalOpen,
        quoteSuccess,
        quoteError,
        closeQuoteModal: () => setQuoteModalOpen(false),
        stockConfirm,
        handleUpdateQuantity,
        handleAcceptStockExceed,
        handleCancelStockExceed,
        handleRemoveItem,
        handleRequestQuote,
        goHome: () => router.push('/'),
        goLogin: () => router.push('/auth/login'),
        goCheckout: () => router.push('/checkout/delivery'),
    };
}
