import mainApi from '@/lib/api/mainApi';
import { setSessionMeta } from '@/lib/api/auth';
import type { ApiResponse } from '@/lib/api/types';

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  [key: string]: unknown;
}

export interface Address {
  id: string;
  fullName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  [key: string]: unknown;
}

export type CreateAddressDto = Omit<Address, 'id'>;
export type UpdateAddressDto = Partial<Omit<Address, 'id'>>;

export const customerService = {
  async getProfile(): Promise<CustomerProfile> {
    const { data } = await mainApi.get<ApiResponse<CustomerProfile>>('/customer/profile');
    return data.data;
  },

  async updateProfile(body: Partial<CustomerProfile>): Promise<CustomerProfile> {
    const { data } = await mainApi.patch<ApiResponse<CustomerProfile>>('/customer/profile', body);
    if (body.fullName && data.data) {
      setSessionMeta('customer', { name: body.fullName, email: data.data.email });
    }
    return data.data;
  },

  async getAddresses(): Promise<Address[]> {
    const { data } = await mainApi.get<ApiResponse<Address[]>>('/customer/addresses');
    return data.data;
  },

  async createAddress(dto: CreateAddressDto): Promise<Address> {
    const { data } = await mainApi.post<ApiResponse<Address>>('/customer/addresses', dto);
    return data.data;
  },

  async updateAddress(id: string, dto: UpdateAddressDto): Promise<Address> {
    const { data } = await mainApi.patch<ApiResponse<Address>>(`/customer/addresses/${id}`, dto);
    return data.data;
  },

  async deleteAddress(id: string): Promise<void> {
    await mainApi.delete(`/customer/addresses/${id}`);
  },

  async setDefaultAddress(id: string): Promise<Address> {
    const { data } = await mainApi.patch<ApiResponse<Address>>(
      `/customer/addresses/${id}/set-default`,
    );
    return data.data;
  },

  // Vehicle CRUD moved to features/garage/services/garageService (the garage
  // is a first-class feature with its own slice, types and verification flow).
};