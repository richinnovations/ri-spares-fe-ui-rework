import { configureStore } from '@reduxjs/toolkit';
import authReducer, { authHydrated, authLoggedIn, authLoggedOut } from '../modules/auth/slice';
import cartReducer, { addToCart } from '../modules/cart/slice';
import searchReducer from '../modules/search/slice';
import { listenerMiddleware } from '../listeners';
import { cartService } from '@/features/cart/services/cartService';

jest.mock('@/features/cart/services/cartService');
const mockedCart = cartService as jest.Mocked<typeof cartService>;

jest.mock('@mantine/notifications', () => ({ notifications: { show: jest.fn() } }));

const flush = () => new Promise((r) => setTimeout(r, 0));

function makeStore() {
  return configureStore({
    reducer: { auth: authReducer, cart: cartReducer, search: searchReducer },
    middleware: (gdm) => gdm({ serializableCheck: false }).prepend(listenerMiddleware.middleware),
  });
}

describe('auth listeners', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    // Login now always triggers a badge-count fetch; default to an empty cart.
    mockedCart.getCartCount.mockResolvedValue({ count: 0, distinctItems: 0 });
  });

  it('login with a pending item: syncs the BACKEND cart, then restores locally', async () => {
    mockedCart.addItem.mockResolvedValue({ items: [] });
    localStorage.setItem(
      'pending_cart_item',
      JSON.stringify({
        id: 'pending-1',
        title: 'Link Rod',
        price: 0,
        image: '',
        brand: 'METZGER',
        category: 'Aftermarket',
        partNumber: '53084904',
        catalogItemId: null,
        isOutOfStock: true,
      }),
    );

    const store = makeStore();
    store.dispatch(authLoggedIn({ name: 'R', email: 'r@x.co' }));
    await flush();
    await flush();

    // Backend sync happened (the quote flow rebuilds from the server cart).
    expect(mockedCart.addItem).toHaveBeenCalledWith(
      expect.objectContaining({ catalogItemId: null, price: 0, partNumber: '53084904' }),
    );
    // Local restore happened and consumed the key.
    expect(store.getState().cart.items).toHaveLength(1);
    expect(localStorage.getItem('pending_cart_item')).toBeNull();
  });

  it('login without a pending item: no backend call, no cart change', async () => {
    const store = makeStore();
    store.dispatch(authLoggedIn({ name: 'R', email: 'r@x.co' }));
    await flush();
    expect(mockedCart.addItem).not.toHaveBeenCalled();
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it('logout wipes cart and bookmarks', async () => {
    const store = makeStore();
    store.dispatch(
      addToCart({ id: 'x', title: 'T', price: 10, image: '', partNumber: 'PN' }),
    );
    store.dispatch(authLoggedOut());
    await flush();
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().cart.count).toBe(0);
    expect(store.getState().search.bookmarked).toEqual({});
  });

  it('auth hydration as a logged-in user fetches the server cart count for the badge', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 5, distinctItems: 4 });
    const store = makeStore();

    store.dispatch(authHydrated({ name: 'R', email: 'r@x.co' }));
    await flush();

    expect(mockedCart.getCartCount).toHaveBeenCalledTimes(1);
    expect(store.getState().cart.count).toBe(5);
  });

  it('auth hydration as a guest does not fetch the cart count', async () => {
    const store = makeStore();

    store.dispatch(authHydrated(null));
    await flush();

    expect(mockedCart.getCartCount).not.toHaveBeenCalled();
    expect(store.getState().cart.count).toBe(0);
  });

  it('login with a pending item syncs it to the server before fetching the count', async () => {
    mockedCart.addItem.mockResolvedValue({ items: [] });
    mockedCart.getCartCount.mockResolvedValue({ count: 2, distinctItems: 2 });
    localStorage.setItem(
      'pending_cart_item',
      JSON.stringify({ id: 'pending-1', title: 'Link Rod', price: 0, image: '', catalogItemId: null }),
    );

    const store = makeStore();
    store.dispatch(authLoggedIn({ name: 'R', email: 'r@x.co' }));
    await flush();
    await flush();

    // Server count is fetched after the pending-item sync, so its value
    // (which includes the just-synced item) overwrites the local +1.
    expect(mockedCart.addItem).toHaveBeenCalled();
    expect(mockedCart.getCartCount).toHaveBeenCalledTimes(1);
    expect(mockedCart.addItem.mock.invocationCallOrder[0]).toBeLessThan(
      mockedCart.getCartCount.mock.invocationCallOrder[0],
    );
    expect(store.getState().cart.count).toBe(2);
  });
});
