// src/features/cancellation/services/cancellationService.ts

import mainApi from '@/lib/api/mainApi';
import type { ApiResponse } from '@/lib/api/types';

export interface CancellationResult {
  orderId: string;
  status: string;
  [key: string]: unknown;
}

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
  [key: string]: unknown;
}

export interface RefundStatus {
  status: string;
  amount?: number;
  [key: string]: unknown;
}

export const cancellationService = {
  async cancelOrder(
    orderId: string,
    reason = 'No reason provided',
    cancelledBy = 'CUSTOMER',
  ): Promise<CancellationResult> {
    const { data } = await mainApi.post<ApiResponse<CancellationResult>>(
      `/cancellation/${orderId}`,
      { cancelledBy, reason },
    );
    return data.data;
  },

  async checkEligibility(orderId: string): Promise<EligibilityResult> {
    const { data } = await mainApi.get<ApiResponse<EligibilityResult>>(
      `/cancellation/eligibility/${orderId}`,
    );
    return data.data;
  },

  async getRefundStatus(orderId: string): Promise<RefundStatus> {
    const { data } = await mainApi.get<ApiResponse<RefundStatus>>(
      `/cancellation/refund-status/${orderId}`,
    );
    return data.data;
  },
};
