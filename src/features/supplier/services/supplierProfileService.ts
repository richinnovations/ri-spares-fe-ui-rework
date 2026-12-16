// src/features/supplier/services/supplierProfileService.ts
//
// The supplier is resolved from the JWT (@GetUser('id')), so no id is sent
// from the client.
//
// Both endpoints spread the record next to a `message`, then the global
// interceptor wraps that again — so the record sits two `data` levels deep.
// `digObject` finds it by looking for `id`.

import { serverApi } from '@/lib/api/client';
import { digObject, shapeError } from '@/lib/api/unwrap';
import type { SupplierProfile, ProfileInput } from '../types/profile.types';

export const supplierProfileService = {
  /** GET /supplier/profile */
  get: async (): Promise<SupplierProfile> => {
    const endpoint = '/supplier/profile';
    const { data } = await serverApi.get(endpoint);
    const profile = digObject<SupplierProfile>(data);
    if (!profile) throw shapeError('profile', `GET ${endpoint}`, data);
    return profile;
  },

  /**
   * PUT /supplier/profile
   * Only businessName and phone are persisted by the backend.
   */
  update: async (input: ProfileInput): Promise<SupplierProfile> => {
    const endpoint = '/supplier/profile';
    const { data } = await serverApi.put(endpoint, input);
    const profile = digObject<SupplierProfile>(data);
    if (!profile) throw shapeError('profile', `PUT ${endpoint}`, data);
    return profile;
  },
};