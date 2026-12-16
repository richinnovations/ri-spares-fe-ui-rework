import { createAsyncThunk } from '@reduxjs/toolkit';
import { cartService } from '@/features/cart/services/cartService';
import type { ListingCard } from '@/features/search/types/listing.types';
import { addToCart, savePendingCartItemAndRedirect, type CartItem } from './slice';
import type { RootState } from '../../index';

/** Map a listing card onto the cart's item shape (pure, unit-tested). */
export const toCartItem = (card: ListingCard): Omit<CartItem, 'quantity'> => ({
  id: card.id,
  title: card.title,
  // Numeric always — the cart API's price field is @IsNumber (0 = unpriced/OOS).
  price: card.price ?? 0,
  image: card.image ?? '',
  brand: card.brand,
  category: card.conditionLabel,
  partNumber: card.partNumber,
  catalogItemId: card.catalogItemId,
  inStock: card.inStock,
  isOutOfStock: !card.inStock,
  estimatedPrice: card.estimatedPrice,
  parentPartNumber: card.parentPartNumber,
});

/**
 * Auth-aware add-to-cart — the ONLY path the listing dispatches. Guests get the
 * pending-item + login redirect flow; authed users sync the backend cart first,
 * then mirror into the slice. Semantics preserved from the legacy results page.
 */
export const addToCartSmart = createAsyncThunk<
  'added' | 'redirected',
  ListingCard,
  { state: RootState; rejectValue: string }
>('cart/addToCartSmart', async (card, { getState, dispatch, rejectWithValue }) => {
  const item = toCartItem(card);

  if (getState().auth.status !== 'authed') {
    dispatch(savePendingCartItemAndRedirect(item));
    return 'redirected';
  }

  try {
    await cartService.addItem({
      catalogItemId: card.catalogItemId,
      quantity: 1,
      title: item.title,
      price: item.price,
      image: item.image,
      brand: item.brand,
      category: item.category,
      partNumber: item.partNumber,
    });
    dispatch(addToCart(item));
    return 'added';
  } catch (e) {
    return rejectWithValue(e instanceof Error ? e.message : 'Failed to add to cart');
  }
});
