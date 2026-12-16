// src/features/supplier/types/order.types.ts
//
// Shape returned by GET /supplier/dashboard/recent-orders.
//
// This is identical to `RecentOrder` in dashboard.types.ts — once a proper
// GET /supplier/orders list endpoint exists, consolidate on this one and have
// the dashboard import it from here.
//
// NOTE: Prisma `Decimal` columns (totalAmount, unitPrice) serialise to JSON
// *strings*, not numbers. Typed as `string` on purpose; convert with Number()
// at the point of use.

export interface SupplierOrderItem {
  quantity: number;
  /** Decimal → string */
  unitPrice: string;
  catalogItem: {
    partNumber: string;
    partName: string | null;
  } | null;
}

export interface SupplierOrder {
  id: string;
  orderNumber: string;
  /** Decimal → string */
  totalAmount: string;
  orderStatus: string;
  paymentStatus: string;
  /** ISO date string */
  createdAt: string;
  user: {
    fullName: string | null;
    email: string;
    phone: string | null;
  } | null;
  orderItems: SupplierOrderItem[];
}

/** Total units across all line items. */
export const totalQuantity = (order: SupplierOrder): number =>
  order.orderItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0);