// src/features/cart/services/cartService.ts

import mainApi from '@/lib/api/mainApi';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse } from '@/lib/api/types';

/** Part summary nested under a backend cart line's catalog item. */
export interface CartLinePart {
  partName?: string;
  partNumber?: string;
  imageUrl?: string;
  brand?: string;
}

export interface CartLineCatalogItem {
  listPrice?: string | number;
  supplierSku?: string;
  part?: CartLinePart;
  [key: string]: unknown;
}

export interface CartItem {
  id: string;
  catalogItemId: string;
  quantity: number;
  catalogItem?: CartLineCatalogItem;
  unitPrice?: string | number;
  title?: string;
  price?: string | number;
  image?: string;
  brand?: string;
  partNumber?: string;
  [key: string]: unknown;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface AddToCartPayload {
  catalogItemId?: string | null;
  quantity: number;
  title?: string;
  price?: string | number;
  image?: string;
  brand?: string;
  category?: string;
  partNumber?: string;
}

/** Response of GET /cart/count — `count` is total units (sum of quantities). */
export interface CartCount {
  count: number;
  distinctItems: number;
}

export const cartService = {
  async getCart(): Promise<Cart> {
    const { data } = await mainApi.get<ApiResponse<Cart>>(ENDPOINTS.cart.root);
    return data.data;
  },

  async getCartCount(): Promise<CartCount> {
    // Background badge fetch — an expired token must not bounce the visitor to login.
    const { data } = await mainApi.get<ApiResponse<CartCount>>(ENDPOINTS.cart.count, {
      meta: { redirectOn401: false },
    });
    return data.data;
  },

  async clearCart(): Promise<void> {
    await mainApi.delete(ENDPOINTS.cart.root);
  },

  async addItem(payload: AddToCartPayload): Promise<Cart> {
    const { data } = await mainApi.post<ApiResponse<Cart>>(ENDPOINTS.cart.items, payload);
    return data.data;
  },

  async updateItem(id: string, quantity: number): Promise<Cart> {
    const { data } = await mainApi.patch<ApiResponse<Cart>>(ENDPOINTS.cart.item(id), { quantity });
    return data.data;
  },

  async removeItem(id: string): Promise<void> {
    await mainApi.delete(ENDPOINTS.cart.item(id));
  },
};
