// src/features/order/types/order.types.ts
//
// Customer-facing order shapes for the account Orders tab.
//
// Every field is optional ON PURPOSE: the backend list/detail payloads are not
// yet normalised, so the legacy component read all of these defensively
// (`order.orderStatus || order.status`, `item.price || item.unitPrice || ...`).
// These types encode exactly that contract — do not tighten fields here without
// normalising the API payloads first.

export interface OrderPartSummary {
    partName?: string;
    partNumber?: string;
    imageUrl?: string;
    brand?: { name?: string };
}

export interface OrderLineItem {
    price?: number;
    unitPrice?: number;
    quotedPrice?: number;
    quantity?: number;
    /** Some list payloads flatten the part fields onto catalogItem itself. */
    catalogItem?: OrderPartSummary & { part?: OrderPartSummary };
}

export interface CustomerOrder {
    id?: string;
    orderId?: string;
    orderNumber?: string;
    status?: string;
    orderStatus?: string;
    createdAt?: string;
    updatedAt?: string;
    totalAmount?: number | string;
    total?: number | string;
    /** Legacy demo fields still read by the cancel / return views. */
    title?: string;
    date?: string;
    quote?: { lineItems?: OrderLineItem[] };
    orderItems?: OrderLineItem[];
}
