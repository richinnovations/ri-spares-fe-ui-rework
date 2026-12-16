// src/features/quote/services/quoteService.ts
import mainApi from '@/lib/api/mainApi';
import { customerService } from '@/features/customer/services/customerService';
import type { ApiResponse } from '@/lib/api/types';

export interface Quote {
  id: string;
  status: string;
  [key: string]: unknown;
}

export interface CartItem {
  id: string;
  catalogItem?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface ProcessQuoteDto {
  items: CartItem[];
  subtotal: number;
  currency?: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const quoteService = {
  async listQuotes(): Promise<Quote[]> {
    const { data } = await mainApi.get<ApiResponse<Quote[]>>('/quotes/mine');
    return data.data;
  },

  async createQuote(dto: {
    supplierId: string;
    catalogItemId: string;
    requestedQuantity?: number;
    searchSessionId?: string;
  }): Promise<Quote> {
    const profile = await customerService.getProfile();
    const { data } = await mainApi.post<ApiResponse<Quote>>('/quotes', {
      userId: profile.id,
      supplierId: dto.supplierId,
      catalogItemId: dto.catalogItemId,
      requestedQuantity: dto.requestedQuantity ?? 1,
      searchSessionId: dto.searchSessionId,
    });
    return data.data;
  },

  async processQuote(dto: ProcessQuoteDto): Promise<Quote> {
    const [profile, cartRes] = await Promise.all([
      customerService.getProfile(),
      mainApi.get<ApiResponse<{ items: CartItem[]; subtotal?: number; currency?: string }>>('/cart'),
    ]);

    const cart = cartRes.data.data;
    const rawItems = cart.items ?? [];

    console.log('[processQuote] raw cart items from /cart:', JSON.stringify(rawItems, null, 2));

    if (rawItems.length === 0) {
      throw new Error('Cannot process quote — cart is empty');
    }

    // Build payload. Every item has the SAME shape (matches Postman).
    // Out-of-stock items = catalogItem still present, but:
    //   - id is null (backend treats as unassigned → admin RFQ)
    //   - inStock: false, availableQty: 0
    //   - part fields carry the part info for emails
    const items = rawItems.map((item: CartItem) => {
      const ci = (item.catalogItem ?? {}) as Record<string, unknown>;
      const part = (ci.part ?? {}) as Record<string, unknown>;
      const ciId = ci?.id;
      const qty = Number(item.quantity);

      const isInStockShape =
        !!ciId && UUID_RE.test(String(ciId)) && Number.isFinite(qty) && qty > 0;

      const base = {
        id: isInStockShape ? ciId : item.id,
        quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
        unitPrice: item.unitPrice != null ? String(item.unitPrice) : '0.00',
        lineTotal: item.lineTotal != null ? String(item.lineTotal) : '0.00',
        currency: item.currency ?? 'USD',
      };

      // Unified catalogItem shape for BOTH in-stock and out-of-stock
      const catalogItem = {
        id: isInStockShape ? ciId : null, // null → backend treats as unassigned
        listPrice: isInStockShape
          ? (ci.listPrice != null ? String(ci.listPrice) : String(item.unitPrice ?? '0.00'))
          : '0.00',
        supplierSku: ci.supplierSku ?? null,
        partNumber: ci.partNumber ?? part.partNumber ?? null,
        inStock: isInStockShape,
        availableQty: isInStockShape ? Number(ci.availableQty ?? 0) : 0,
        part: {
          partNumber: part.partNumber ?? ci.partNumber ?? null,
          partName: part.partName ?? ci.partName ?? null,
          brand: part.brand ?? ci.brand ?? 'OEM',
          imageUrl: part.imageUrl ?? ci.imageUrl ?? null,
        },
      };

      if (!isInStockShape) {
        console.log('[processQuote] out-of-stock item:', {
          cartLineId: item.id,
          partNumber: catalogItem.part.partNumber,
          partName: catalogItem.part.partName,
          brand: catalogItem.part.brand,
        });
      }

      return { ...base, catalogItem };
    });

    const inStockCount = items.filter(i => i.catalogItem.id !== null).length;
    const outOfStockCount = items.length - inStockCount;
    console.log(`[processQuote] classification → in-stock: ${inStockCount}, out-of-stock: ${outOfStockCount}`);

    const subtotalSource = cart.subtotal ?? dto.subtotal;
    const payload = {
      userId: profile.id,
      subtotal:
        typeof subtotalSource === 'number'
          ? subtotalSource.toFixed(2)
          : String(subtotalSource ?? '0.00'),
      currency: cart.currency ?? dto.currency ?? 'USD',
      items,
    };

    console.log('[processQuote] final payload:', JSON.stringify(payload, null, 2));

    const { data } = await mainApi.post<ApiResponse<Quote>>('/quotes/process', payload, {
      timeout: 60_000,
    });
    return data.data;
  },
};