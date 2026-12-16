// src/features/vehicle-selector/services/vehicleSelectorService.ts
//
// Calls apresolver's vehicle-selector cascade + per-vehicle catalog endpoints directly
// via the `resolver` axios preset (no auth/tenant; raw JSON, no ApiResponse wrapper).

import { resolverApi } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type {
  SelectorMakesResponse,
  SelectorModelsResponse,
  SelectorVariantsResponse,
  ResolverVehicleDetail,
  VehicleCategoriesResponse,
} from '../types/vehicleSelector.types';

export const vehicleSelectorService = {
  /** All makes, popularity-sorted. */
  getMakes: async (signal?: AbortSignal): Promise<SelectorMakesResponse> => {
    const { data } = await resolverApi.get<SelectorMakesResponse>(ENDPOINTS.resolver.selectorMakes, {
      signal,
    });
    return data;
  },

  /** Model families for a make. */
  getModels: async (makeId: number, signal?: AbortSignal): Promise<SelectorModelsResponse> => {
    const { data } = await resolverApi.get<SelectorModelsResponse>(
      ENDPOINTS.resolver.selectorModels(makeId),
      { signal },
    );
    return data;
  },

  /**
   * Variants for a model family. Fetched unfiltered — year narrowing happens client-side
   * so one fetch serves every year choice.
   */
  getVariants: async (
    makeId: number,
    bucketKey: string,
    signal?: AbortSignal,
  ): Promise<SelectorVariantsResponse> => {
    const { data } = await resolverApi.get<SelectorVariantsResponse>(
      ENDPOINTS.resolver.selectorVariants(makeId, bucketKey),
      { signal },
    );
    return data;
  },

  /** Vehicle detail by linkage target — used to rehydrate the ?vehicle= deep link. */
  getVehicleDetail: async (
    linkageTargetId: number,
    signal?: AbortSignal,
  ): Promise<ResolverVehicleDetail> => {
    const { data } = await resolverApi.get<ResolverVehicleDetail>(
      ENDPOINTS.resolver.vehicleDetail(linkageTargetId),
      { signal },
    );
    return data;
  },

  /** Categories applicable to a resolved vehicle (real or derived tier). */
  getVehicleCategories: async (
    linkageTargetId: number,
    signal?: AbortSignal,
  ): Promise<VehicleCategoriesResponse> => {
    const { data } = await resolverApi.get<VehicleCategoriesResponse>(
      ENDPOINTS.resolver.vehicleCategories(linkageTargetId),
      { signal, params: { linkage_target_type: 'P' } },
    );
    return data;
  },
};
