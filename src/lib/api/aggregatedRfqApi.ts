// src/lib/api/aggregatedRfqApi.ts
//
// API client for the aggregated-RFQ feature. Mirrors the style of quotesApi:
// raw → normalized shapes, single unwrap helper, axios error normalization.

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import { extractErrorMessage } from './errors';
import type {
    ApiResponse,
    AggregatableGroup,
    AggregatedRfqRecord,
    AggregatedRfqDetail,
    CreateAggregatedRfqBody,
    FinalizeAggregatedRfqBody,
    AggregatedRfqSummary,
    PreviewAllocationBody,
    PreviewAllocationResult,
} from '../../features/admin/types/admin.types';

export const aggregatedRfqApi = {
    async getAggregatableLines(): Promise<AggregatableGroup[]> {
        try {
            const response = await mainApi.get<ApiResponse<AggregatableGroup[]>>(
                '/aggregated-rfq/aggregatable-lines',
            );
            return unwrap(response);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch aggregatable lines');
        }
    },

    async createAggregatedRfq(
        body: CreateAggregatedRfqBody,
    ): Promise<AggregatedRfqRecord> {
        try {
            const response = await mainApi.post<ApiResponse<AggregatedRfqRecord>>(
                '/aggregated-rfq/create',
                body,
            );
            return unwrap(response);
        } catch (err) {
            throw toApiError(err, 'Failed to create aggregated RFQ');
        }
    },

    async getRfqWithResponses(rfqId: string): Promise<AggregatedRfqDetail> {
        try {
            const response = await mainApi.get<ApiResponse<AggregatedRfqDetail>>(
                `/aggregated-rfq/${rfqId}/responses`,
            );
            return unwrap(response);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                throw new Error('Aggregated RFQ not found');
            }
            throw toApiError(err, 'Failed to fetch RFQ detail');
        }
    },


    async previewAllocation(
        body: PreviewAllocationBody,
    ): Promise<PreviewAllocationResult> {
        try {
            const response = await mainApi.post<ApiResponse<PreviewAllocationResult>>(
                '/aggregated-rfq/preview-allocation',
                body,
            );
            return unwrap(response);
        } catch (err) {
            throw extractErrorMessage(err, 'Failed to preview allocation');
        }
    },

    async finalizeAggregatedRfq(body: FinalizeAggregatedRfqBody): Promise<void> {
        try {
            await mainApi.post<ApiResponse<unknown>>(
                '/aggregated-rfq/finalize',
                body,
            );
        } catch (err) {
            throw toApiError(err, 'Failed to finalize aggregated RFQ');
        }
    },


    async getAllAggregatedRfqs(): Promise<AggregatedRfqSummary[]> {
        try {
            const response = await mainApi.get<ApiResponse<AggregatedRfqSummary[]>>(
                '/aggregated-rfq/all',
            );
            return unwrap(response);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch aggregated RFQs');
        }
    },
};