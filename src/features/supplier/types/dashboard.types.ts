// src/features/supplier/types/dashboard.types.ts
//
// Shapes returned by GET /supplier/dashboard/*.
//
// NOTE: Prisma `Decimal` columns (totalAmount, unitPrice, listPrice) serialise
// to JSON *strings*, not numbers. They are typed as `string` on purpose —
// convert with Number() at the point of use. The `stats` figures are already
// coerced to numbers server-side.

export interface DashboardStats {
  orderPending: number;
  orderProcessing: number;
  ordersCompleted: number;
  totalProducts: number;
  totalItemsSold: number;
  /** Escrow held but not yet released */
  currentBalance: number;
  /** Escrow released to the supplier */
  totalEarning: number;
  /** Commission on unreleased escrow */
  pendingCommission: number;
}

export interface DashboardStatsResponse {
  supplier: {
    id: string;
    businessName: string | null;
    status: string;
  };
  stats: DashboardStats;
}

export interface RecentOrderItem {
  quantity: number;
  /** Decimal → string */
  unitPrice: string;
  catalogItem: {
    partNumber: string;
    partName: string | null;
  } | null;
}

export interface RecentOrder {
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
  orderItems: RecentOrderItem[];
}

export interface LowStockItem {
  quantityOnHand: number;
  quantityReserved: number;
  condition: string;
  catalogItem: {
    partNumber: string;
    partName: string | null;
    /** Decimal → string */
    listPrice: string;
  } | null;
}
