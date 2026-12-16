import { createAsyncThunk, createSlice, PayloadAction, type Dispatch } from '@reduxjs/toolkit';
import { notifications } from '@mantine/notifications';
import { cartService, type CartCount } from '@/features/cart/services/cartService';

export interface CartItem {
    id: string;
    title: string;
    price: string | number;
    unitPrice?: string | number;
    quantity: number;
    image: string;
    brand?: string;
    category?: string;
    partNumber?: string;
    catalogItemId?: string | null;
    inStock?: boolean;
    /** OOS metadata (Redux/localStorage only — never sent to the cart API).
     *  Out-of-stock items are deliberately addable: they feed the quote flow. */
    isOutOfStock?: boolean;
    estimatedPrice?: number | null;
    parentPartNumber?: string | null;
}

export type CartCountStatus = 'idle' | 'loading' | 'ready' | 'error';

interface CartState {
    items: CartItem[];
    /** Badge count (total units). Hydrated from GET /cart/count at boot, then
     *  kept in sync by every cart mutation — `items` may be a partial view
     *  (e.g. one in-session add) while this stays authoritative. */
    count: number;
    countStatus: CartCountStatus;
}

const initialState: CartState = {
    items: [],
    count: 0,
    countStatus: 'idle',
};

/** Lightweight server-count hydration for the navbar badge (auth listeners dispatch this). */
export const fetchCartCount = createAsyncThunk<CartCount>('cart/fetchCount', () =>
    cartService.getCartCount(),
);

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<Omit<CartItem, 'quantity'>>) => {
            const existingItem = state.items.find((item) => item.id === action.payload.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.items.push({ ...action.payload, quantity: 1 });
            }
            state.count += 1;
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            const removed = state.items.find((item) => item.id === action.payload);
            if (removed) state.count = Math.max(0, state.count - removed.quantity);
            state.items = state.items.filter((item) => item.id !== action.payload);
        },

        updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
            const item = state.items.find((item) => item.id === action.payload.id);
            if (item) {
                if (action.payload.quantity > 0) {
                    state.count = Math.max(0, state.count + (action.payload.quantity - item.quantity));
                    item.quantity = action.payload.quantity;
                } else {
                    // Remove if quantity becomes 0
                    state.count = Math.max(0, state.count - item.quantity);
                    state.items = state.items.filter(i => i.id !== action.payload.id);
                }
            }
        },
        clearCart: (state) => {
            state.items = [];
            state.count = 0;
            state.countStatus = 'idle';
        },
        setCartItems: (state, action: PayloadAction<CartItem[]>) => {
            state.items = action.payload;
            // Full hydration is authoritative — recompute over any hydrated/delta value.
            state.count = action.payload.reduce((total, item) => total + item.quantity, 0);
            state.countStatus = 'ready';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCartCount.pending, (state) => {
                state.countStatus = 'loading';
            })
            .addCase(fetchCartCount.fulfilled, (state, action) => {
                state.count = action.payload.count;
                state.countStatus = 'ready';
            })
            .addCase(fetchCartCount.rejected, (state) => {
                // Keep the last known count — a failed background fetch must not blank the badge.
                state.countStatus = 'error';
            });
    },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, setCartItems } = cartSlice.actions;

export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectCartTotal = (state: { cart: CartState }) =>
    state.cart.items.reduce((total, item) => {
        const itemPrice = typeof item.price === 'string' ? parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0 : (item.price || 0);
        return total + (itemPrice * item.quantity);
    }, 0);
export const selectCartItemsCount = (state: { cart: CartState }) => state.cart.count;
export const selectCartCountStatus = (state: { cart: CartState }) => state.cart.countStatus;

// Thunk to save a pending cart item and redirect to login
export const savePendingCartItemAndRedirect = (item: Omit<CartItem, 'quantity'>) => () => {
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem('pending_cart_item', JSON.stringify(item));
            notifications.show({
                title: 'Sign In Required',
                message: 'Please log in to add items to your cart. Redirecting you to login...',
                color: 'blue'
            });
            setTimeout(() => {
                window.location.href = '/auth/login?redirect=/cart';
            }, 1800);
        } catch (e) {
            console.error('Failed to save pending cart item', e);
        }
    }
};

// Thunk to restore the pending cart item after login
export const restorePendingCartItem = () => (dispatch: Dispatch) => {
    if (typeof window !== 'undefined') {
        try {
            const pendingItemStr = localStorage.getItem('pending_cart_item');
            if (pendingItemStr) {
                const item = JSON.parse(pendingItemStr);
                dispatch(cartSlice.actions.addToCart(item));
                localStorage.removeItem('pending_cart_item');
                return true;
            }
        } catch (e) {
            console.error('Failed to restore pending cart item', e);
        }
    }
    return false;
};

export default cartSlice.reducer;
