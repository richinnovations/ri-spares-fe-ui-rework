// src/features/supplier/services/supplierCatalogService.ts
//
// Supplier catalog items. Supplier is resolved from the JWT (@GetUser('id')),
// so no id is sent from the client.
//
// Endpoints (from SupplierUploadController):
//   GET    /supplier/catalog?page&limit      → paginated list
//   POST   /supplier/catalog/item            → create
//   PATCH  /supplier/catalog/item/:id        → update
//   DELETE /supplier/catalog/item/:id?hard=  → soft delete (or hard=true)

import { serverApi } from '@/lib/api/client';
import { digArray, digObject, digTotal, shapeError } from '@/lib/api/unwrap';
import type {
  CatalogItem,
  CreateCatalogInput,
  UpdateCatalogInput,
} from '../types/catalog.types';

interface ListResult {
  items: CatalogItem[];
  total: number;
}

export const supplierCatalogService = {
  /** GET /supplier/catalog?page&limit */
  list: async (page = 1, limit = 20): Promise<ListResult> => {
    const endpoint = '/supplier/catalog';
    const { data } = await serverApi.get(endpoint, { params: { page, limit } });
    const items = digArray<CatalogItem>(data);
    if (!items) throw shapeError('catalog', `GET ${endpoint}`, data);
    return { items, total: digTotal(data, items.length) };
  },

  /** POST /supplier/catalog/item */
  create: async (input: CreateCatalogInput): Promise<CatalogItem> => {
    const endpoint = '/supplier/catalog/item';
    const { data } = await serverApi.post(endpoint, input);
    const item = digObject<CatalogItem>(data);
    if (!item) throw shapeError('catalog', `POST ${endpoint}`, data);
    return item;
  },

  /** PATCH /supplier/catalog/item/:id */
  update: async (id: string, input: UpdateCatalogInput): Promise<CatalogItem> => {
    const endpoint = `/supplier/catalog/item/${id}`;
    const { data } = await serverApi.patch(endpoint, input);
    const item = digObject<CatalogItem>(data);
    if (!item) throw shapeError('catalog', `PATCH ${endpoint}`, data);
    return item;
  },

  /**
   * DELETE /supplier/catalog/item/:id
   * Soft delete by default (sets isActive false); pass hard=true to remove.
   */
  remove: async (id: string, hard = false): Promise<void> => {
    await serverApi.delete(`/supplier/catalog/item/${id}`, {
      params: hard ? { hard: 'true' } : undefined,
    });
  },
};