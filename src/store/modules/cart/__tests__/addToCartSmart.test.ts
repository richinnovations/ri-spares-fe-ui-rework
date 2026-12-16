import { configureStore } from '@reduxjs/toolkit';
import authReducer, { authHydrated } from '../../auth/slice';
import cartReducer from '../slice';
import { addToCartSmart } from '../thunks';
import { cartService } from '@/features/cart/services/cartService';
import type { ListingCard } from '@/features/search/types/listing.types';
import type { MappedProduct } from '@/features/search/services/searchService';

jest.mock('@/features/cart/services/cartService');
const mockedCart = cartService as jest.Mocked<typeof cartService>;

// The guest path shows a Mantine notification + hard redirect — stub it out.
jest.mock('@mantine/notifications', () => ({ notifications: { show: jest.fn() } }));

const card: ListingCard = {
  id: 'p1',
  section: 'exact',
  partNumber: '43512-06150',
  title: 'Brake Disc',
  brand: 'Toyota',
  conditionLabel: 'OEM Genuine',
  matchPercent: null,
  price: 1800,
  currency: 'INR',
  priceDisplay: '₹1800.00',
  compareAtPrice: null,
  estimatedPrice: null,
  image: null,
  availabilityStatus: 'IN_STOCK',
  quantityAvailable: 3,
  catalogItemId: '3f1b9a52-1c9e-4a7b-8f5d-2d6a4b8c9e01',
  inStock: true,
  fitment: [],
  fitmentSummary: '',
  partTypeLabel: 'Brake Disc',
  parentPartNumber: null,
  source: {} as MappedProduct,
};

// OOS aftermarket child: no catalog link, no price — still addable (quote flow).
const oosCard: ListingCard = {
  ...card,
  id: 'p1-BR-09',
  section: 'aftermarket',
  partNumber: 'BR-09.A407.11',
  conditionLabel: 'Premium Aftermarket',
  price: null,
  priceDisplay: null,
  estimatedPrice: 4200,
  availabilityStatus: 'NOT_LISTED',
  quantityAvailable: 0,
  catalogItemId: null,
  inStock: false,
  parentPartNumber: '43512-06150',
};

function makeStore(loggedIn: boolean) {
  const store = configureStore({
    reducer: { auth: authReducer, cart: cartReducer },
  });
  store.dispatch(authHydrated(loggedIn ? { name: 'R', email: 'r@x.co' } : null));
  return store;
}

describe('addToCartSmart', () => {
  beforeEach(() => jest.clearAllMocks());

  it('guest: stashes pending item and reports redirected (no backend call)', async () => {
    const store = makeStore(false);
    const result = await store.dispatch(addToCartSmart(card) as never);
    expect((result as { payload: unknown }).payload).toBe('redirected');
    expect(mockedCart.addItem).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('pending_cart_item') ?? '{}').id).toBe('p1');
    localStorage.removeItem('pending_cart_item');
  });

  it('authed: syncs backend then mirrors into the slice', async () => {
    mockedCart.addItem.mockResolvedValue({ items: [] });
    const store = makeStore(true);
    const result = await store.dispatch(addToCartSmart(card) as never);
    expect((result as { payload: unknown }).payload).toBe('added');
    expect(mockedCart.addItem).toHaveBeenCalledWith(
      expect.objectContaining({ catalogItemId: card.catalogItemId, quantity: 1 }),
    );
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it('authed OOS: sends null catalogItemId + numeric 0 price, slice keeps quote metadata', async () => {
    mockedCart.addItem.mockResolvedValue({ items: [] });
    const store = makeStore(true);
    const result = await store.dispatch(addToCartSmart(oosCard) as never);
    expect((result as { payload: unknown }).payload).toBe('added');
    expect(mockedCart.addItem).toHaveBeenCalledWith(
      expect.objectContaining({ catalogItemId: null, price: 0, quantity: 1 }),
    );
    const item = store.getState().cart.items[0];
    expect(item.isOutOfStock).toBe(true);
    expect(item.estimatedPrice).toBe(4200);
    expect(item.parentPartNumber).toBe('43512-06150');
  });

  it('guest OOS: pending item keeps the quote metadata for post-login restore', async () => {
    const store = makeStore(false);
    await store.dispatch(addToCartSmart(oosCard) as never);
    const pending = JSON.parse(localStorage.getItem('pending_cart_item') ?? '{}');
    expect(pending.isOutOfStock).toBe(true);
    expect(pending.price).toBe(0);
    localStorage.removeItem('pending_cart_item');
  });

  it('authed: backend failure rejects with a message and adds nothing', async () => {
    mockedCart.addItem.mockRejectedValue(new Error('Inventory said no'));
    const store = makeStore(true);
    const result = await store.dispatch(addToCartSmart(card) as never);
    expect((result as { payload: unknown }).payload).toBe('Inventory said no');
    expect(store.getState().cart.items).toHaveLength(0);
  });
});
