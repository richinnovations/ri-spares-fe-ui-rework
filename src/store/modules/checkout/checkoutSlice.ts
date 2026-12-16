// import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// export interface DeliveryInfo {
//     firstName: string;
//     lastName: string;
//     country: string;
//     addressLine1: string;
//     addressLine2: string;
//     city: string;
//     state: string;
//     zipCode: string;
//     phone: string;
//     email: string;
//     createAccount: boolean;
//     shipToDifferent: boolean;
//     notes: string;
// }

// export interface OrderSummary {
//     orderId: string;
//     placedAt: string;
//     estimatedDelivery: string;
// }

// export interface CheckoutState {
//     deliveryInfo: DeliveryInfo | null;
//     orderSummary: OrderSummary | null;
//     isProcessing: boolean;
//     error: string | null;
// }

// const initialState: CheckoutState = {
//     deliveryInfo: null,
//     orderSummary: null,
//     isProcessing: false,
//     error: null,
// };

// const checkoutSlice = createSlice({
//     name: 'checkout',
//     initialState,
//     reducers: {
//         saveDeliveryInfo(state, action: PayloadAction<DeliveryInfo>) {
//             state.deliveryInfo = action.payload;
//         },
//         setProcessing(state, action: PayloadAction<boolean>) {
//             state.isProcessing = action.payload;
//         },
//         placeOrderSuccess(state, action: PayloadAction<OrderSummary>) {
//             state.orderSummary = action.payload;
//             state.isProcessing = false;
//             state.error = null;
//         },
//         placeOrderFailure(state, action: PayloadAction<string>) {
//             state.error = action.payload;
//             state.isProcessing = false;
//         },
//         resetCheckout() {
//             return initialState;
//         },
//     },
// });

// export const {
//     saveDeliveryInfo,
//     setProcessing,
//     placeOrderSuccess,
//     placeOrderFailure,
//     resetCheckout,
// } = checkoutSlice.actions;

// export default checkoutSlice.reducer;




// src/store/modules/checkout/checkoutSlice.ts
//
// Extended to support TWO checkout sources: cart and quote.
//   - source = 'cart' → existing behavior, items come from cart slice
//   - source = 'quote' → items snapshotted from a finalized quote
//
// All checkout pages read items via `selectCheckoutItems` (unified).

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import { selectCartItems, selectCartTotal } from '@/store/modules/cart/slice';

// ── Types ─────────────────────────────────────────────────────────────────

export interface DeliveryInfo {
    firstName: string;
    lastName: string;
    country: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    email: string;
    createAccount: boolean;
    shipToDifferent: boolean;
    notes: string;
}

export interface OrderSummary {
    orderId: string;
    placedAt: string;
    estimatedDelivery: string;
}

/**
 * Shape we display on checkout pages. We normalize quote line items into
 * this shape so the existing UI keeps working unchanged.
 */
export interface CheckoutLine {
    id: string;
    title: string;
    price: number;
    quantity: number;
    image?: string | null;
    brand?: string | null;
    partNumber?: string | null;
    catalogItemId?: string | null;
}

export type CheckoutSource = 'cart' | 'quote';

export interface CheckoutState {
    deliveryInfo: DeliveryInfo | null;
    orderSummary: OrderSummary | null;
    isProcessing: boolean;
    error: string | null;

    // ── Quote-source extension ─────────────────────────────────────
    source: CheckoutSource;
    quoteId: string | null;
    quoteItems: CheckoutLine[] | null;
    quoteTotal: number | null;
    quoteCurrency: string | null;
}

const initialState: CheckoutState = {
    deliveryInfo: null,
    orderSummary: null,
    isProcessing: false,
    error: null,

    source: 'cart',
    quoteId: null,
    quoteItems: null,
    quoteTotal: null,
    quoteCurrency: null,
};

// ── Slice ─────────────────────────────────────────────────────────────────

const checkoutSlice = createSlice({
    name: 'checkout',
    initialState,
    reducers: {
        saveDeliveryInfo(state, action: PayloadAction<DeliveryInfo>) {
            state.deliveryInfo = action.payload;
        },
        setProcessing(state, action: PayloadAction<boolean>) {
            state.isProcessing = action.payload;
        },
        placeOrderSuccess(state, action: PayloadAction<OrderSummary>) {
            state.orderSummary = action.payload;
            state.isProcessing = false;
            state.error = null;
        },
        placeOrderFailure(state, action: PayloadAction<string>) {
            state.error = action.payload;
            state.isProcessing = false;
        },
        resetCheckout() {
            return initialState;
        },

        // ── Quote-source actions ───────────────────────────────────
        startQuoteCheckout(
            state,
            action: PayloadAction<{
                quoteId: string;
                items: CheckoutLine[];
                total: number;
                currency: string;
            }>,
        ) {
            state.source = 'quote';
            state.quoteId = action.payload.quoteId;
            state.quoteItems = action.payload.items;
            state.quoteTotal = action.payload.total;
            state.quoteCurrency = action.payload.currency;
            // Clear any previous order/error so user has a fresh checkout
            state.orderSummary = null;
            state.error = null;
        },

        clearQuoteCheckout(state) {
            state.source = 'cart';
            state.quoteId = null;
            state.quoteItems = null;
            state.quoteTotal = null;
            state.quoteCurrency = null;
        },
    },
});

export const {
    saveDeliveryInfo,
    setProcessing,
    placeOrderSuccess,
    placeOrderFailure,
    resetCheckout,
    startQuoteCheckout,
    clearQuoteCheckout,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;

// ── Unified selectors ─────────────────────────────────────────────────────

export const selectCheckoutSource = (state: RootState): CheckoutSource =>
    state.checkout.source;

export const selectIsQuoteCheckout = (state: RootState): boolean =>
    state.checkout.source === 'quote';

export const selectQuoteId = (state: RootState): string | null =>
    state.checkout.quoteId;

/**
 * Returns the items currently being checked out.
 * - source='cart' → cart items from cart slice
 * - source='quote' → snapshotted quote items
 */
export const selectCheckoutItems = (state: RootState): CheckoutLine[] => {
    if (state.checkout.source === 'quote') {
        return state.checkout.quoteItems ?? [];
    }
    // Cast cart items to CheckoutLine shape (cart items already have these fields)
    return (selectCartItems(state) as unknown as CheckoutLine[]) ?? [];
};

/**
 * Returns the total for the current checkout source.
 */
export const selectCheckoutTotal = (state: RootState): number => {
    if (state.checkout.source === 'quote') {
        return state.checkout.quoteTotal ?? 0;
    }
    return selectCartTotal(state);
};

export const selectCheckoutCurrency = (state: RootState): string => {
    if (state.checkout.source === 'quote') {
        return state.checkout.quoteCurrency ?? 'USD';
    }
    return 'USD'; // cart is USD by default in this codebase
};