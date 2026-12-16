// src/features/supplier/services/supplierService.ts

import mainApi from '@/lib/api/mainApi';
import type { ApiResponse } from '@/lib/api/types';

export interface CatalogItem {
  id: string;
  partNumber?: string;
  listPrice?: number;
  condition?: string;
  partType?: string;
  [key: string]: unknown;
}

export interface InventoryItem {
  id: string;
  quantityOnHand?: number;
  overridePrice?: number;
  condition?: string;
  catalogItem?: { partNumber?: string };
  [key: string]: unknown;
}

export interface UploadResult {
  inserted?: number;
  updated?: number;
  errors?: unknown[];
  [key: string]: unknown;
}

export const supplierService = {
  async getCatalog(signal?: AbortSignal): Promise<CatalogItem[]> {
    const { data } = await mainApi.get<ApiResponse<CatalogItem[]>>('/supplier/catalog', { signal });
    return data.data;
  },

  async getInventory(signal?: AbortSignal): Promise<InventoryItem[]> {
    const { data } = await mainApi.get<ApiResponse<InventoryItem[]>>('/supplier/inventory', { signal });
    return data.data;
  },

  async uploadFile(type: 'catalog' | 'inventory', file: File): Promise<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await mainApi.post<ApiResponse<UploadResult>>(
      `/supplier/upload/${type}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return data.data;
  },
};
