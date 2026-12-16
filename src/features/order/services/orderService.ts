// src/features/order/services/orderService.ts

import mainApi from '@/lib/api/mainApi';
import type { ApiResponse } from '@/lib/api/types';

export interface Order {
  id: string;
  status: string;
  [key: string]: unknown;
}

export const orderService = {
  async listOrders(): Promise<Order[]> {
    const { data } = await mainApi.get<ApiResponse<Order[]>>('/orders');
    return data.data;
  },

  async getOrder(id: string): Promise<Order> {
    const { data } = await mainApi.get<ApiResponse<Order>>(`/orders/${id}`);
    return data.data;
  },
};
