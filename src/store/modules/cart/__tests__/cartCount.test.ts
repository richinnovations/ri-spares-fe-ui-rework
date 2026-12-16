import { configureStore } from '@reduxjs/toolkit';
import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  setCartItems,
  fetchCartCount,
  selectCartItemsCount,
  selectCartCountStatus,
  type CartItem,
} from '../slice';
import { cartService } from '@/features/cart/services/cartService';

jest.mock('@/features/cart/services/cartService');
const mockedCart = cartService as jest.Mocked<typeof cartService>;

jest.mock('@mantine/notifications', () => ({ notifications: { show: jest.fn() } }));

function makeStore() {
  return configureStore({ reducer: { cart: cartReducer } });
}

const item = (overrides: Partial<Omit<CartItem, 'quantity'>> = {}): Omit<CartItem, 'quantity'> => ({
  id: 'p1',
  title: 'Brake Disc',
  price: 100,
  image: '',
  partNumber: 'PLQ-1004',
  ...overrides,
});

const cartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  ...item(),
  quantity: 1,
  ...overrides,
});

describe('cart count state', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('hydrates count and status from fetchCartCount.fulfilled', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 3, distinctItems: 2 });
    const store = makeStore();

    await store.dispatch(fetchCartCount());

    expect(selectCartItemsCount(store.getState())).toBe(3);
    expect(selectCartCountStatus(store.getState())).toBe('ready');
  });

  it('adding an item after count hydration increments the hydrated count', async () => {
    // The hard case: server cart has 3 units, user adds 1 from a search page
    // before the full cart was ever loaded — badge must show 4, not 1.
    mockedCart.getCartCount.mockResolvedValue({ count: 3, distinctItems: 3 });
    const store = makeStore();
    await store.dispatch(fetchCartCount());

    store.dispatch(addToCart(item()));

    expect(selectCartItemsCount(store.getState())).toBe(4);
  });

  it('re-adding an existing item bumps the count by one', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 3, distinctItems: 3 });
    const store = makeStore();
    await store.dispatch(fetchCartCount());

    store.dispatch(addToCart(item()));
    store.dispatch(addToCart(item()));

    expect(selectCartItemsCount(store.getState())).toBe(5);
  });

  it('setCartItems recomputes the count from the full item list', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 99, distinctItems: 9 });
    const store = makeStore();
    await store.dispatch(fetchCartCount());

    store.dispatch(
      setCartItems([cartItem({ id: 'a', quantity: 2 }), cartItem({ id: 'b', quantity: 3 })]),
    );

    expect(selectCartItemsCount(store.getState())).toBe(5);
  });

  it('updateQuantity adjusts the count by the delta, including removal at zero', () => {
    const store = makeStore();
    store.dispatch(setCartItems([cartItem({ id: 'a', quantity: 1 }), cartItem({ id: 'b', quantity: 2 })]));

    store.dispatch(updateQuantity({ id: 'a', quantity: 3 }));
    expect(selectCartItemsCount(store.getState())).toBe(5);

    store.dispatch(updateQuantity({ id: 'b', quantity: 0 }));
    expect(selectCartItemsCount(store.getState())).toBe(3);
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it('removeFromCart subtracts the removed item quantity', () => {
    const store = makeStore();
    store.dispatch(setCartItems([cartItem({ id: 'a', quantity: 2 }), cartItem({ id: 'b', quantity: 1 })]));

    store.dispatch(removeFromCart('a'));

    expect(selectCartItemsCount(store.getState())).toBe(1);
  });

  it('clearCart zeroes the count and resets status to idle', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 3, distinctItems: 3 });
    const store = makeStore();
    await store.dispatch(fetchCartCount());

    store.dispatch(clearCart());

    expect(selectCartItemsCount(store.getState())).toBe(0);
    expect(selectCartCountStatus(store.getState())).toBe('idle');
  });

  it('a rejected fetch marks status error and leaves the count untouched', async () => {
    mockedCart.getCartCount.mockResolvedValue({ count: 2, distinctItems: 2 });
    const store = makeStore();
    await store.dispatch(fetchCartCount());

    mockedCart.getCartCount.mockRejectedValue(new Error('network'));
    await store.dispatch(fetchCartCount());

    expect(selectCartItemsCount(store.getState())).toBe(2);
    expect(selectCartCountStatus(store.getState())).toBe('error');
  });
});
