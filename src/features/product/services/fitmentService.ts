// PDP fitment check — the server proxies to the resolver's pipeline
// check-compatibility endpoint (TecDoc / cache-DB verdict). Public route:
// works for guests, so no auth meta needed beyond the serverApi defaults.

import mainApi from '@/lib/api/mainApi';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse } from '@/lib/api/types';
import type { FitmentVehicleRef, ServerFitmentVerdict } from '../types/product.types';

export const fitmentService = {
    async checkCompatibility(
        partNumber: string,
        vehicle: FitmentVehicleRef,
        signal?: AbortSignal,
    ): Promise<ServerFitmentVerdict> {
        const { data } = await mainApi.post<ApiResponse<ServerFitmentVerdict>>(
            ENDPOINTS.catalog.checkCompatibility,
            {
                partNumber,
                vehicle: {
                    linkageTargetId: vehicle.linkageTargetId,
                    kTypeId: vehicle.kTypeId,
                    linkageTargetType: vehicle.linkageTargetType,
                },
            },
            { signal },
        );
        return data.data;
    },
};
