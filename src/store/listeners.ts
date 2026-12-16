import { createListenerMiddleware } from '@reduxjs/toolkit';
import { authHydrated, authLoggedIn, authLoggedOut } from './modules/auth/slice';
import { clearCart, fetchCartCount, restorePendingCartItem, type CartItem } from './modules/cart/slice';
import { clearBookmarks } from './modules/search/slice';
import { cartService } from '@/features/cart/services/cartService';

/**
 * Cross-cutting auth flows live here, not in components: logging in restores a
 * guest's pending cart item; logging out wipes personal artifacts. Wired into
 * the store via `.prepend(listenerMiddleware.middleware)`.
 */
export const listenerMiddleware = createListenerMiddleware();

// Boot-time hydration: AuthBootstrap dispatches authHydrated once per load, so a
// logged-in user gets their server cart count (navbar badge) on any landing page.
listenerMiddleware.startListening({
  actionCreator: authHydrated,
  effect: (action, api) => {
    if (action.payload) void api.dispatch(fetchCartCount());
  },
});

listenerMiddleware.startListening({
  actionCreator: authLoggedIn,
  effect: async (_action, api) => {
    // Snapshot before restore — the thunk consumes the localStorage key.
    const raw = typeof window !== 'undefined' ? localStorage.getItem('pending_cart_item') : null;

    if (raw) {
      // Sync the pending item into the BACKEND cart first: the quote flow
      // (`POST /quotes/process`) rebuilds its payload from the server cart, so
      // a Redux-only restore would leave "Request for Quote" with nothing to
      // process. Best-effort — the Redux restore below still runs on failure.
      try {
        const item = JSON.parse(raw) as CartItem;
        await cartService.addItem({
          catalogItemId: item.catalogItemId ?? null,
          quantity: 1,
          title: item.title,
          price: typeof item.price === 'number' ? item.price : 0,
          image: item.image,
          brand: item.brand,
          category: item.category,
          partNumber: item.partNumber,
        });
      } catch {
        // Server cart sync failed — the item still lands in the local cart.
      }
    }

    // Idempotent: no-op when localStorage has no pending item.
    api.dispatch(restorePendingCartItem());

    // Server truth last: the count includes the just-synced pending item and
    // overwrites the local +1 from the restore above.
    void api.dispatch(fetchCartCount());
  },
});

listenerMiddleware.startListening({
  actionCreator: authLoggedOut,
  effect: (_action, api) => {
    api.dispatch(clearCart());
    api.dispatch(clearBookmarks());
  },
});
