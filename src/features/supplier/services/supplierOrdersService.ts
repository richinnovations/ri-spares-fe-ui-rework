// src/features/supplier/services/supplierOrdersService.ts
//
// Supplier orders. The supplier is resolved from the JWT (@GetUser('id')),
// so no id is sent from the client.
//
// LIMITATION: the backend currently exposes only
// GET /supplier/dashboard/recent-orders, which returns the 10 newest orders
// with no pagination, search, or status filter. Filtering below happens
// client-side over those 10 rows.
//
// When a real list endpoint lands (GET /supplier/orders?page&search&status),
// swap `list()` to call it and move filtering server-side.

import { serverApi } from '@/lib/api/client';
import { digArray, shapeError } from '@/lib/api/unwrap';
import type { SupplierOrder } from '../types/order.types';

export const supplierOrdersService = {
  /** GET /supplier/dashboard/recent-orders — 10 newest orders. */
  list: async (): Promise<SupplierOrder[]> => {
    const endpoint = '/supplier/dashboard/recent-orders';
    const { data } = await serverApi.get(endpoint);
    const orders = digArray<SupplierOrder>(data);
    if (!orders) throw shapeError('orders', `GET ${endpoint}`, data);
    return orders;
  },
};