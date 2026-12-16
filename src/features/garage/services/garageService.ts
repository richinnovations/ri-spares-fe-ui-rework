import mainApi from '@/lib/api/mainApi';
import type { ApiResponse } from '@/lib/api/types';
import type {
  CreateVehiclePayload,
  GarageVehicle,
  UpdateVehiclePayload,
} from '../types/garage.types';

const BASE = '/customer/vehicles';

export const garageService = {
  async getVehicles(): Promise<GarageVehicle[]> {
    const { data } = await mainApi.get<ApiResponse<GarageVehicle[]>>(BASE);
    return data.data;
  },

  async addVehicle(payload: CreateVehiclePayload): Promise<GarageVehicle> {
    const { data } = await mainApi.post<ApiResponse<GarageVehicle>>(BASE, payload);
    return data.data;
  },

  async updateVehicle(id: string, payload: UpdateVehiclePayload): Promise<GarageVehicle> {
    const { data } = await mainApi.patch<ApiResponse<GarageVehicle>>(`${BASE}/${id}`, payload);
    return data.data;
  },

  /** Re-run server-side verification ("Verify now" on PENDING/UNVERIFIED cards). */
  async verifyVehicle(id: string): Promise<GarageVehicle> {
    const { data } = await mainApi.post<ApiResponse<GarageVehicle>>(`${BASE}/${id}/verify`);
    return data.data;
  },

  async deleteVehicle(id: string): Promise<void> {
    await mainApi.delete(`${BASE}/${id}`);
  },
};
