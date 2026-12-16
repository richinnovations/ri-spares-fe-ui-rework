// Pure cart helpers lifted verbatim from the legacy CartPage — behavior must
// stay identical; only the location and typing changed.

import type { CartItem as BackendCartLine } from '../services/cartService';
import type { CartItem } from '@/store/modules/cart/slice';

/** Parse "Only 64 unit(s) available." → 64, "out of stock" → 0, otherwise null. */
export function parseAvailableFromMessage(msg: string): number | null {
    if (!msg) return null;
    if (/out of stock/i.test(msg)) return 0;
    const match = msg.match(/Only\s+(\d+)\s+unit/i);
    return match ? parseInt(match[1], 10) : null;
}

export const formatPrice = (value: number): string => `$${value.toFixed(2)}`;

export function isUUID(str: string): boolean {
    const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return regex.test(str);
}

export const toNum = (v: string | number | undefined | null): number =>
    typeof v === 'string' ? parseFloat(v.replace(/[^0-9.]/g, '')) || 0 : (v || 0);

/** Out-of-stock = no price, no qty, OR the user accepted exceeding stock. */
export const isItemOutOfStock = (item: CartItem, exceededIds: ReadonlySet<string>): boolean =>
    toNum(item.price) <= 0 ||
    (item.quantity ?? 0) <= 0 ||
    exceededIds.has(item.id);

/** Safe narrowing of an axios-ish error to the backend message string. */
export function getApiErrorMessage(err: unknown): string {
    if (err && typeof err === 'object') {
        const withResponse = err as { response?: { data?: { message?: unknown } }; message?: unknown };
        const backendMsg = withResponse.response?.data?.message;
        if (typeof backendMsg === 'string') return backendMsg;
        if (typeof withResponse.message === 'string') return withResponse.message;
    }
    return '';
}

/** Map backend cart lines onto the redux cart shape (field precedence preserved). */
export function mapBackendCart(items: BackendCartLine[]): CartItem[] {
    return items.map((item) => {
        const rawPrice = item.unitPrice || item.catalogItem?.listPrice || item.price || 0;
        const priceNum = parseFloat(String(rawPrice).replace(/[^0-9.]/g, '')) || 0;
        const qty = item.quantity || 0;
        return {
            id: item.id,
            title: item.catalogItem?.part?.partName || item.catalogItem?.supplierSku || item.title || 'Unknown Part',
            price: priceNum,
            unitPrice: priceNum,
            quantity: qty,
            image: item.catalogItem?.part?.imageUrl || item.image || '',
            brand: item.catalogItem?.part?.brand || item.brand || 'OEM',
            partNumber: item.catalogItem?.part?.partNumber || item.partNumber || '',
            catalogItemId: item.catalogItemId || null,
        };
    });
}
